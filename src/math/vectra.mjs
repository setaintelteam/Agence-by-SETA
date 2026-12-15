import { addDecimal, multiplyDecimal, decimal } from "../arithmetic/decima.mjs";

function assertDecimal(value) {
  if (!value || typeof value !== "object" || typeof value.coefficient !== "bigint" ||
      !Number.isInteger(value.scale) || value.scale < 0 || value.scale > 18) {
    throw new TypeError("VECTRA decimal tensor entries must be DECIMA values");
  }
}

export function vector(values) {
  if (!Array.isArray(values) || values.length === 0) throw new TypeError("VECTRA vector must be a non-empty array");
  values.forEach(assertDecimal);
  return Object.freeze([...values]);
}

export function matrix(rows) {
  if (!Array.isArray(rows) || rows.length === 0 || !Array.isArray(rows[0]) || rows[0].length === 0) {
    throw new TypeError("VECTRA matrix must have at least one row and one column");
  }
  const columns = rows[0].length;
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== columns) throw new RangeError("VECTRA matrix rows must have equal lengths");
    row.forEach(assertDecimal);
  }
  return Object.freeze(rows.map((row) => Object.freeze([...row])));
}

export function vectorShape(value) {
  if (!Array.isArray(value) || value.length === 0) throw new TypeError("VECTRA vector required");
  value.forEach(assertDecimal);
  return [value.length];
}

export function matrixShape(value) {
  if (!Array.isArray(value) || value.length === 0 || !Array.isArray(value[0]) || value[0].length === 0) {
    throw new TypeError("VECTRA matrix required");
  }
  const columns = value[0].length;
  if (value.some((row) => !Array.isArray(row) || row.length !== columns)) {
    throw new RangeError("VECTRA matrix must be rectangular");
  }
  value.forEach((row) => row.forEach(assertDecimal));
  return [value.length, columns];
}

export function addVectors(left, right) {
  const [leftLength] = vectorShape(left);
  const [rightLength] = vectorShape(right);
  if (leftLength !== rightLength) throw new RangeError("VECTRA vector shape mismatch");
  return vector(left.map((value, index) => addDecimal(value, right[index])));
}

export function dotProduct(left, right) {
  const [leftLength] = vectorShape(left);
  const [rightLength] = vectorShape(right);
  if (leftLength !== rightLength) throw new RangeError("VECTRA dot-product shape mismatch");
  let total = decimal(0n, 0);
  for (let index = 0; index < leftLength; index += 1) {
    total = addDecimal(total, multiplyDecimal(left[index], right[index]));
  }
  return total;
}

export function scaleVector(value, scalar) {
  vectorShape(value);
  assertDecimal(scalar);
  return vector(value.map((entry) => multiplyDecimal(entry, scalar)));
}

export function transpose(value) {
  const [rows, columns] = matrixShape(value);
  return matrix(Array.from({ length: columns }, (_, column) =>
    Array.from({ length: rows }, (_, row) => value[row][column]),
  ));
}

export function addMatrices(left, right) {
  const leftShape = matrixShape(left);
  const rightShape = matrixShape(right);
  if (leftShape[0] !== rightShape[0] || leftShape[1] !== rightShape[1]) {
    throw new RangeError("VECTRA matrix shape mismatch");
  }
  return matrix(left.map((row, i) => row.map((value, j) => addDecimal(value, right[i][j]))));
}

export function multiplyMatrixVector(left, right) {
  const [rows, columns] = matrixShape(left);
  const [vectorLength] = vectorShape(right);
  if (columns !== vectorLength) throw new RangeError("VECTRA matrix/vector shape mismatch");
  return vector(left.map((row) => dotProduct(row, right)));
}

export function multiplyMatrices(left, right) {
  const [leftRows, leftColumns] = matrixShape(left);
  const [rightRows, rightColumns] = matrixShape(right);
  if (leftColumns !== rightRows) throw new RangeError("VECTRA matrix multiplication shape mismatch");
  const columns = transpose(right);
  return matrix(Array.from({ length: leftRows }, (_, row) =>
    Array.from({ length: rightColumns }, (_, column) => dotProduct(left[row], columns[column])),
  ));
}
