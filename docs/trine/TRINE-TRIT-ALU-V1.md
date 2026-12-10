# TRINE Trit-Slice ALU v1

## Full-adder rule

Each input trit and carry-in is in {-1, 0, +1}. Let t = a + b + carry-in. The output sum trit s is the unique member of {-1, 0, +1} congruent to t modulo 3; carry-out c is (t-s)/3. This guarantees:

`a + b + carry_in = sum + 3 * carry_out`

The carry-out is always a trit. The implementation enumerates all 27 possible input combinations.

## Word adder

`addTritWords(left, right, { width })` performs a least-significant-trit-first ripple carry internally, accepts canonical most-significant-trit-first strings, and returns a canonical result. Default width is the 27-trit TAM word.

Signed overflow is detected when both operands have the same sign trit and the result sign differs. Overflow is rejected with `TAM_WORD_OVERFLOW`. Inputs wider than the selected word width are rejected. The computed result is cross-checked against the BigInt reference engine.

## Current scope

This is a trit-slice ripple-carry adder, not a complete ALU datapath. It does not yet implement subtraction circuitry, multiplication circuitry, division circuitry, registers, flags, instruction decoding, or TAM execution. The arithmetic reference engine remains the oracle for these next increments.
