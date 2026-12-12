# A04 — Measurement and Unit Conversion

**Book ID:** SETA-ARITHMETIC-A04  
**Edition:** English 1.0.0-draft  
**Status:** Authored draft; technical, metrology, editorial and accessibility review pending  
**Prerequisites:** A01 Counting, Place Value and Zero; A02 The Four Operations; A03 Fractions, Decimals and Ratios

## Purpose and scope

Measurement attaches a number and a unit to a quantity. This book teaches how to choose units, record measurements, convert between compatible units, estimate uncertainty and check dimensional consistency. It introduces common SI and US customary units without implying that every conversion is exact or that every measuring instrument has the same precision.

A measurement is not just a number. “5” is incomplete; “5 metres” identifies a length. Keep the unit with the value through every calculation.

## 1. Quantity, unit and dimension

A quantity is a measurable property, such as length, mass, time, temperature or volume. A unit is an agreed reference amount. A dimension describes the kind of quantity independently of its unit.

Examples:
- 2 metres and 200 centimetres are lengths.
- 3 kilograms and 3 seconds are different dimensions even though the numeral is the same.
- Speed is length divided by time, such as metres per second.

Only convert between units of the same dimension unless a defined physical relationship is being applied. Never add a length to a mass or compare a temperature interval with a volume.

## 2. SI foundations

The International System of Units (SI) is the internationally agreed system of measurement. Its seven base quantities are length (metre, m), mass (kilogram, kg), time (second, s), electric current (ampere, A), thermodynamic temperature (kelvin, K), amount of substance (mole, mol) and luminous intensity (candela, cd).

Many useful units are derived:
- area: square metre (m²)
- volume: cubic metre (m³)
- speed: metre per second (m/s)
- force: newton (N)
- energy: joule (J)
- pressure: pascal (Pa)

The litre (L) is accepted for use with SI; 1 L = 1 dm³ = 1000 mL. Prefixes are powers of ten: kilo (k) = 1000, centi (c) = 1/100, milli (m) = 1/1000, and micro (µ) = 1/1,000,000. A prefix changes the unit scale, not the physical dimension.

## 3. Common length conversions

Exact relationships useful for everyday conversion:
- 1 kilometre (km) = 1000 metres (m)
- 1 metre (m) = 100 centimetres (cm) = 1000 millimetres (mm)
- 1 inch (in) = 25.4 millimetres exactly
- 1 foot (ft) = 12 inches = 0.3048 metres exactly
- 1 yard (yd) = 3 feet = 0.9144 metres exactly
- 1 international mile (mi) = 1.609344 kilometres exactly

Example: 5 ft = 5 × 12 = 60 in.  
Example: 2.5 km = 2.5 × 1000 = 2500 m.

Do not confuse the international mile with a nautical mile. A nautical mile is 1852 metres and is used in navigation.

## 4. Mass and weight

Mass measures inertia and is commonly expressed in kilograms or grams. Weight is a force caused by gravity and is measured in newtons. Everyday speech often says “weight” when a scale reports mass; technical writing should distinguish them.

Common mass conversions:
- 1 kg = 1000 g
- 1 g = 1000 mg
- 1 international avoirdupois pound (lb) = 0.45359237 kg exactly
- 1 avoirdupois ounce (oz) = 1/16 lb exactly

The pound-to-kilogram factor is exact by definition for the international avoirdupois pound. A scale reading still has instrument uncertainty.

## 5. Volume and capacity

Volume is three-dimensional space. Capacity is the amount a container can hold. Common conversions:
- 1 L = 1000 mL
- 1 m³ = 1000 L
- 1 US liquid gallon = 3.785411784 L exactly
- 1 US liquid quart = 1/4 US gallon
- 1 US liquid pint = 1/2 US quart
- 1 US customary cup = 1/2 US liquid pint

Do not confuse US customary and Imperial gallons, pints or fluid ounces. Always name the system when ambiguity is possible. Dry-volume measures are a separate convention.

## 6. Time units

The SI base unit of time is the second. Common exact relationships include:
- 1 minute = 60 seconds
- 1 hour = 60 minutes = 3600 seconds
- 1 day = 24 hours as a conventional civil-time duration

A calendar month is not a fixed number of seconds. Months and years vary in length. Civil days can be affected by time-zone and daylight-saving rules. For elapsed physical duration, use a defined time scale and timestamp convention; for calendar arithmetic, state the calendar and local-time rules.

## 7. Temperature scales

Temperature scales have different zero points and interval sizes. Celsius and kelvin have equal-sized increments; Fahrenheit increments are 5/9 of a Celsius increment.

Conversions:
\[
°C = (°F - 32)\times\frac{5}{9}
\]
\[
°F = °C\times\frac{9}{5}+32
\]
\[
K = °C + 273.15
\]

A temperature difference is not converted with the same offset as an absolute temperature. A change of 10 °C equals a change of 10 K and 18 °F. Do not add the 32-degree Fahrenheit offset to a temperature interval.

Kelvin is written K, not °K. Ordinary Celsius values can be negative; thermodynamic temperature in kelvin is nonnegative.

## 8. Conversion as a factor

For a linear unit conversion, multiply by a conversion factor equal to one:

\[
\text{new value}=\text{old value}\times\frac{\text{new-unit equivalent}}{\text{old-unit equivalent}}.
\]

Arrange the factor so the old unit cancels. Example: 3 ft × (12 in / 1 ft) = 36 in.

For exact defined relationships, keep factors as fractions where possible. Do not round intermediate values unnecessarily.

Temperature conversions are affine: they may include an offset as well as a scale factor. They cannot be handled by a simple multiplicative factor alone.

## 9. Dimensional analysis

Write units alongside numbers and cancel them as algebraic labels. For example:

\[
\frac{120\text{ km}}{2\text{ h}}=60\text{ km/h}.
\]

Before accepting a formula, check that both sides have compatible dimensions. If a calculation adds 3 metres to 4 seconds, the expression is invalid regardless of the numeric result.

Area and volume require powers of the conversion factor:
- 1 m = 100 cm
- 1 m² = 10,000 cm²
- 1 m³ = 1,000,000 cm³

A common error is multiplying an area or volume by the length factor only once.

## 10. Precision, uncertainty and significant digits

A displayed value is limited by the measurement process. A ruler marked in millimetres cannot justify unlimited decimal places. Record the instrument, resolution, calibration status and conditions when precision matters.

Distinguish:
- Resolution: smallest displayed or readable increment.
- Accuracy: closeness to an accepted reference value.
- Precision: repeatability or spread of measurements.
- Uncertainty: quantified doubt associated with a result.

Do not claim that a conversion makes the original measurement more accurate. Converting 2.0 cm to 20 mm changes the unit, not the measurement quality.

For measured values, retain guard digits during calculations and round at the reporting stage according to a stated rule. Significant-figure conventions are useful summaries but do not replace a proper uncertainty budget in technical work.

## 11. Worked examples

**A. Length:** 4.2 km = 4200 m.  
**B. Inches to millimetres:** 7 in = 177.8 mm.  
**C. Mass:** 2 lb = 0.90718474 kg (exact conversion factor; input measurement precision may be lower).  
**D. Volume:** 2 US gal = 7.570823568 L.  
**E. Temperature:** 68 °F = 20 °C.  
**F. Speed:** 90 km in 1.5 h = 60 km/h.  
**G. Area:** A square with sides 2 m has area 4 m². In centimetres, each side is 200 cm and the area is 40,000 cm², not 400 cm².

## 12. Common errors

- Omitting units from a measurement or answer.
- Converting between US customary and Imperial units as if they were identical.
- Confusing mass with weight.
- Applying a length factor only once to area or volume.
- Using a temperature offset for a temperature difference.
- Treating a calendar month as a fixed duration.
- Reporting more precision than the instrument supports.
- Rounding each intermediate calculation.
- Converting between incompatible dimensions.

## 13. Practice

1. Convert 3.6 km to metres.
2. Convert 4250 mm to metres.
3. Convert 8 inches to millimetres.
4. Convert 5 feet to inches.
5. Convert 2.5 kg to grams.
6. Convert 16 ounces to pounds.
7. Convert 3 US liquid gallons to litres.
8. Convert 90 minutes to seconds.
9. Convert 77 °F to °C.
10. Convert 25 °C to kelvin.
11. A vehicle travels 180 km in 2.5 hours. Find its average speed in km/h.
12. A square has side length 0.5 m. Find its area in cm².
13. Explain why 4 metres + 3 seconds is not a valid sum.
14. Explain why a 30-day calendar month cannot be assumed for every month.

## 14. Answer key

1. 3600 m.
2. 4.25 m.
3. 203.2 mm.
4. 60 in.
5. 2500 g.
6. 1 lb.
7. 11.356235352 L.
8. 5400 s.
9. 25 °C.
10. 298.15 K.
11. 72 km/h.
12. 2500 cm².
13. Length and time are different dimensions and cannot be added.
14. Calendar months have different day counts; calendar arithmetic must name the calendar and convention.

## 15. Canonical computational conventions

- A unit identifier includes its measurement system where ambiguity exists, for example US_gallon.
- Each unit has a dimension and an exact scale factor to a declared base unit where defined.
- Affine units such as °C and °F also require an offset and explicit interval handling.
- Rational conversion factors are preferred for exact definitions; decimal display is a presentation layer.
- Conversion between different dimensions is rejected unless a separately defined physical model authorizes it.
- Unit symbols are case-sensitive where standards require it.
- A conversion preserves input uncertainty; it does not create measurement accuracy.
- Rounding mode, output precision and significant-digit policy must be explicit.

## 16. Review and publication record

**Sources to verify before approval:** BIPM SI Brochure; NIST Guide for the Use of the International System of Units (SI); NIST Handbook 44 where applicable; authoritative definitions for US customary units and international agreements defining exact conversion factors.  
**Source register:** not yet populated with edition-specific URLs, access dates and pinpoint references.  
**Rights:** original draft; repository license and contributor-rights decision pending.  
**Metrology review:** pending.  
**Mathematical review:** pending.  
**Accessibility/print review:** pending.  
**Translations:** not yet authored.  
**ARK registration/retrieval:** pending.  
**Release status:** draft only; not an approved metrology standard.
