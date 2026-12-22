# Peptide Intelligence: first implementation slice

**Version:** 0.1.0  
**Maturity:** L3 source implementation; focused local unit tests pass  
**Scope:** offline sequence validation and descriptive calculations only

## Implemented

- Canonical 20-amino-acid sequence validation.
- Whitespace/case normalization with deterministic error codes.
- Configurable maximum sequence length (default 500 residues).
- Optional acceptance of B/Z/X ambiguity symbols at validation time; descriptor calculations reject ambiguity until a documented ambiguity model exists.
- Multi-record FASTA parser with duplicate-ID detection, a 1 MiB UTF-8 input ceiling, and a 1,000-record ceiling by default. Both limits are configurable with positive safe-integer options.
- Composition counts.
- Approximate monoisotopic mass for an unmodified linear peptide (sum of residue masses plus water).
- Kyte-Doolittle GRAVY and aromatic-residue fraction.
- Approximate Henderson-Hasselbalch net charge estimate at a caller-selected pH.
- SHA-256 input provenance hash and method version.
- JSON Schema for source-attributed sequence records.

## Explicitly not implemented

No structure prediction, docking, target binding prediction, anticancer activity prediction, toxicity, pharmacokinetics, synthesis, patient modeling, or clinical efficacy simulation is implemented by this slice. No candidate ranking or therapeutic recommendation is produced.

## Scientific assumptions

Mass calculation uses the monoisotopic residue-mass table in source and assumes a linear, unmodified peptide with free termini. Net charge uses fixed illustrative pKa values and a simple Henderson-Hasselbalch approximation. Actual pKa values can shift with sequence context, solvent, temperature, structure, and modifications. GRAVY is a sequence-level hydropathy summary, not a solubility measurement.

## FASTA compatibility

The parser supports ordinary multiline FASTA records, retaining the first whitespace-delimited header token as the record ID and the full trimmed header as description. It is intentionally small and dependency-free. For richer format handling and sequence record interoperability, Biopython SeqIO provides mature format-specific parsers and iterators: https://biopython.org/docs/latest/api/Bio.SeqIO.html and https://biopython.org/docs/latest/api/Bio.SeqIO.FastaIO.html.

## Test command

Run npm test from the repository root. Tests use Node.js built-in node:test; no additional package is required.

## Safety and interpretation

Outputs are computed descriptors, not experimental evidence. They do not establish biological function, target selectivity, safety, efficacy, or clinical relevance. Synthetic fixtures must remain labeled as synthetic. Any future biological interpretation requires source-backed evidence and independent domain review.


## Bounded input contract

The FASTA parser rejects inputs above `maxInputBytes` (default 1,048,576 UTF-8 bytes) and inputs declaring more than `maxRecords` (default 1,000) before constructing sequence records. Both limits can be lowered or raised explicitly with positive safe-integer options. These limits bound parser input and record-count growth; they are not a complete process memory or CPU sandbox. Individual sequence length remains bounded by the existing per-record limit (default 500 residues).

The limits are resource-control defaults, not a statement that all biological datasets fit within them. Callers handling larger research datasets must use a reviewed streaming design rather than simply raising limits without analysis.
