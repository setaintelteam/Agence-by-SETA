# SETA Mechanical and Paper Calculator 001
Version: 1.0.0
Status: proposed design specification

## Objective
Design arithmetic tools that can be operated with no electricity, battery, internet connection or software. A digital calculator may mirror the same operations, but the physical device must remain independently usable.

## Three physical classes
### Class P — Paper instruments
- Place-value addition and subtraction grids.
- Multiplication lattice sheets.
- Fraction and ratio strips.
- Unit-conversion wheels and lookup tables.
- Probability and forecast worksheet.
- Printable record sheets with input, operation, result, units and check.

Paper tools are the first low-cost prototype because they can be printed and tested without manufacturing.

### Class M — Hand-operated instruments
- Abacus/counting frame for place-value arithmetic.
- Decimal place-value slider with carry/borrow windows.
- Multiplication rods or indexed tables.
- Circular slide rule for approximate multiplication, division, roots and scale calculations.
- Mechanical gear calculator concept for addition/subtraction and, in later iterations, multiplication/division.

### Class T — Teaching and demonstration models
- Transparent place-value columns.
- Fraction bars and ratio rails.
- Gear-train demonstration board.
- Balanced-ternary bead/slider model, clearly labelled as an experimental teaching instrument until independently tested.

## Functional requirements
- Clearly label input, operation, result and units.
- Include zero and negative-number handling where the instrument supports them.
- Show carry, borrow, overflow and remainder rather than hiding them.
- Define precision and rounding behavior.
- Provide a manual reset and a way to detect misalignment or invalid settings.
- Include a printed operating guide in en, zh-Hans, ja and ko.
- Provide worked examples and a self-check procedure.
- Never imply that a slide rule produces exact decimal answers; state its precision limits.
- Mechanical designs must include tolerances, materials, wear points and calibration instructions before fabrication.

## Recommended prototype sequence
1. Paper addition/subtraction grid and multiplication lattice.
2. Printable fraction/ratio strips and unit-conversion wheel.
3. Abacus teaching guide with decimal place-value examples.
4. Sliding place-value calculator with carry/borrow windows.
5. Circular slide rule prototype for approximate calculations.
6. Gear calculator only after a documented mechanical design review.

## Verification
- Create a shared test-vector set covering zero, signs, carries, borrows, fractions, repeating decimals, large values, overflow and rounding.
- Have two independent operators execute each physical test.
- Compare the physical result with an independently implemented reference calculator.
- Record precision, repeatability, operator errors and failure modes.
- Test translation and labels with native-language reviewers.
- Publish known limitations beside every instrument.

## Safety and manufacturing
This specification is not a fabrication drawing. No gear ratios, tolerances or material choices should be treated as production-ready until mechanical engineering review and prototype testing. Avoid sharp edges, pinch points and small detachable parts where children may use the device.

## Status boundary
No physical calculator has been manufactured or validated by this document. Initial deliverables are printable paper instruments, operating books and test vectors.
