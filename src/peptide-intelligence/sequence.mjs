import { createHash } from 'node:crypto';

export const CANONICAL_AMINO_ACIDS = Object.freeze('ACDEFGHIKLMNPQRSTVWY'.split(''));
export const MAX_SEQUENCE_LENGTH = 500;
export const MAX_FASTA_INPUT_BYTES = 1_048_576;
export const MAX_FASTA_RECORDS = 1_000;

const RESIDUE_MONOISOTOPIC_MASS = Object.freeze({
  A: 71.037114, C: 103.009185, D: 115.026943, E: 129.042593,
  F: 147.068414, G: 57.021464, H: 137.058912, I: 113.084064,
  K: 128.094963, L: 113.084064, M: 131.040485, N: 114.042927,
  P: 97.052764, Q: 128.058578, R: 156.101111, S: 87.032028,
  T: 101.047679, V: 99.068414, W: 186.079313, Y: 163.063329,
});
const KYTE_DOOLITTLE = Object.freeze({
  A: 1.8, C: 2.5, D: -3.5, E: -3.5, F: 2.8, G: -0.4, H: -3.2,
  I: 4.5, K: -3.9, L: 3.8, M: 1.9, N: -3.5, P: -1.6, Q: -3.5,
  R: -4.5, S: -0.8, T: -0.7, V: 4.2, W: -0.9, Y: -1.3,
});
const BASIC_SIDE_CHAINS = Object.freeze({ K: 10.5, R: 12.5, H: 6.0 });
const ACIDIC_SIDE_CHAINS = Object.freeze({ D: 3.9, E: 4.1, C: 8.3, Y: 10.1 });
const WATER_MONOISOTOPIC_MASS = 18.010565;

function fail(code, message, details = {}) {
  return { valid: false, errors: [{ code, message, ...details }] };
}

export function validateSequence(input, options = {}) {
  const maxLength = options.maxLength ?? MAX_SEQUENCE_LENGTH;
  if (typeof input !== 'string') return fail('SEQUENCE_NOT_STRING', 'Sequence must be a string.');
  const sequence = input.replace(/\s+/g, '').toUpperCase();
  if (sequence.length === 0) return fail('SEQUENCE_EMPTY', 'Sequence must contain at least one residue.');
  if (!Number.isInteger(maxLength) || maxLength < 1) {
    return fail('INVALID_MAX_LENGTH', 'maxLength must be a positive integer.');
  }
  if (sequence.length > maxLength) {
    return fail('SEQUENCE_TOO_LONG', 'Sequence exceeds the configured maximum of ' + maxLength + ' residues.', { length: sequence.length, maxLength });
  }
  const allowed = new Set(options.allowAmbiguous === true
    ? [...CANONICAL_AMINO_ACIDS, 'B', 'Z', 'X']
    : CANONICAL_AMINO_ACIDS);
  const invalid = [...new Set([...sequence].filter((residue) => !allowed.has(residue)))];
  if (invalid.length) return fail('INVALID_RESIDUE', 'Sequence contains unsupported residue symbols.', { invalidResidues: invalid });
  if (options.allowAmbiguous !== true && /[BZX]/.test(sequence)) {
    return fail('AMBIGUOUS_RESIDUE', 'Ambiguous residues require allowAmbiguous=true.');
  }
  return { valid: true, sequence, length: sequence.length, alphabet: options.allowAmbiguous === true ? 'extended-protein' : 'canonical-protein', warnings: [] };
}

export function parseFasta(text, options = {}) {
  if (typeof text !== 'string' || text.trim() === '') {
    return { valid: false, records: [], errors: [{ code: 'FASTA_EMPTY', message: 'FASTA input must be a non-empty string.' }] };
  }
  const maxInputBytes = options.maxInputBytes ?? MAX_FASTA_INPUT_BYTES;
  const maxRecords = options.maxRecords ?? MAX_FASTA_RECORDS;
  if (!Number.isSafeInteger(maxInputBytes) || maxInputBytes < 1) {
    return { valid: false, records: [], errors: [{ code: 'INVALID_MAX_INPUT_BYTES', message: 'maxInputBytes must be a positive safe integer.' }] };
  }
  if (!Number.isSafeInteger(maxRecords) || maxRecords < 1) {
    return { valid: false, records: [], errors: [{ code: 'INVALID_MAX_RECORDS', message: 'maxRecords must be a positive safe integer.' }] };
  }
  const inputBytes = Buffer.byteLength(text, 'utf8');
  if (inputBytes > maxInputBytes) {
    return { valid: false, records: [], errors: [{ code: 'FASTA_INPUT_TOO_LARGE', message: 'FASTA input exceeds the configured byte limit.', inputBytes, maxInputBytes }] };
  }
  const lines = text.split(/\\r?\\n/);
  const headerCount = lines.reduce((count, line) => count + (line.trim().startsWith('>') ? 1 : 0), 0);
  if (headerCount > maxRecords) {
    return { valid: false, records: [], errors: [{ code: 'FASTA_TOO_MANY_RECORDS', message: 'FASTA input exceeds the configured record limit.', recordCount: headerCount, maxRecords }] };
  }
  const records = [];
  const errors = [];
  let header = null;
  let chunks = [];
  const finish = (lineNumber) => {
    if (header === null) return;
    const id = header.trim().split(/\s+/, 1)[0];
    if (!id) {
      errors.push({ code: 'FASTA_HEADER_EMPTY', message: 'FASTA header must contain an identifier.', lineNumber });
      return;
    }
    const checked = validateSequence(chunks.join(''), options);
    if (!checked.valid) errors.push({ ...checked.errors[0], recordId: id, lineNumber });
    else records.push({ id, description: header.trim(), sequence: checked.sequence, length: checked.length });
  };
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) continue;
    if (line.startsWith('>')) {
      finish(index + 1);
      header = line.slice(1);
      chunks = [];
    } else if (header === null) {
      errors.push({ code: 'FASTA_HEADER_MISSING', message: 'Sequence data appeared before the first FASTA header.', lineNumber: index + 1 });
    } else {
      chunks.push(line);
    }
  }
  finish(lines.length);
  const ids = new Set();
  for (const record of records) {
    if (ids.has(record.id)) errors.push({ code: 'FASTA_DUPLICATE_ID', message: 'FASTA record identifiers must be unique.', recordId: record.id });
    ids.add(record.id);
  }
  return { valid: errors.length === 0 && records.length > 0, records, errors };
}

function estimateNetCharge(sequence, pH) {
  const fractionProtonated = (pKa) => 1 / (1 + (10 ** (pH - pKa)));
  const fractionDeprotonated = (pKa) => 1 / (1 + (10 ** (pKa - pH)));
  let charge = fractionProtonated(8.0) - fractionDeprotonated(3.1);
  for (const [residue, pKa] of Object.entries(BASIC_SIDE_CHAINS)) {
    let count = 0;
    for (const item of sequence) if (item === residue) count += 1;
    charge += count * fractionProtonated(pKa);
  }
  for (const [residue, pKa] of Object.entries(ACIDIC_SIDE_CHAINS)) {
    let count = 0;
    for (const item of sequence) if (item === residue) count += 1;
    charge -= count * fractionDeprotonated(pKa);
  }
  return charge;
}

export function analyzeSequence(input, options = {}) {
  const checked = validateSequence(input, options);
  if (!checked.valid) return checked;
  const { sequence, length } = checked;
  if (/[BZX]/.test(sequence)) {
    return fail('AMBIGUOUS_DESCRIPTOR_UNSUPPORTED', 'Descriptor calculations currently require canonical amino-acid residues.');
  }
  const composition = Object.fromEntries(CANONICAL_AMINO_ACIDS.map((residue) => [residue, 0]));
  for (const residue of sequence) composition[residue] += 1;
  const residueMass = [...sequence].reduce((sum, residue) => sum + RESIDUE_MONOISOTOPIC_MASS[residue], 0);
  const gravy = [...sequence].reduce((sum, residue) => sum + KYTE_DOOLITTLE[residue], 0) / length;
  const aromaticCount = [...sequence].filter((residue) => 'FYW'.includes(residue)).length;
  const pH = options.pH ?? 7.0;
  if (typeof pH !== 'number' || !Number.isFinite(pH) || pH < 0 || pH > 14) {
    return fail('INVALID_PH', 'pH must be a finite number between 0 and 14.');
  }
  const canonicalPayload = JSON.stringify({ sequence, pH, methodVersion: 'seta-peptide-descriptors-0.1.0' });
  const inputHash = createHash('sha256').update(canonicalPayload).digest('hex');
  return {
    valid: true,
    sequence,
    length,
    composition,
    descriptors: {
      monoisotopicMassDa: Number((residueMass + WATER_MONOISOTOPIC_MASS).toFixed(6)),
      gravyKyteDoolittle: Number(gravy.toFixed(4)),
      aromaticityFraction: Number((aromaticCount / length).toFixed(4)),
      estimatedNetChargeAtPH: Number(estimateNetCharge(sequence, pH).toFixed(4)),
      pH,
    },
    provenance: {
      method: 'SETA descriptive peptide calculator',
      methodVersion: '0.1.0',
      inputHashSha256: inputHash,
      evidenceClass: 'computed-descriptor',
    },
    warnings: [
      'Descriptors are approximate and depend on stated residue-mass and pKa conventions.',
      'Unmodified linear peptide assumption; terminal chemistry and post-translational modifications are not modeled.',
      'These descriptors do not predict target binding, anticancer activity, toxicity, pharmacokinetics, or clinical benefit.',
    ],
  };
}
