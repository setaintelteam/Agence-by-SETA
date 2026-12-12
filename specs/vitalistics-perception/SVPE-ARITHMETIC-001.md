# SVPE-ARITHMETIC-001 — Vitalistics Perception Arithmetic

**Version:** 0.1.0-draft | **Maturity:** L2

This book defines measurements and ratios for visual analysis. Every quantity must state its units, coordinate system, calibration, valid range and uncertainty. Ratios are descriptors, not proof of meaning.

## 1. Coordinate and scale discipline

For an image of width W and height H, normalize coordinates:
u = x/W, v = y/H.
This allows comparison across image sizes but does not remove perspective distortion.

For a segment with endpoints (x1,y1), (x2,y2):
L = sqrt((x2-x1)^2 + (y2-y1)^2)
theta = atan2(y2-y1, x2-x1).

These are pixel-space measurements unless a calibrated scale is available. Never call pixels millimeters.

## 2. Aspect and proportion

For a bounding box with width w and height h:
AR = w/h, where h > 0.

For two measured lengths:
R_ab = L_a/L_b, where L_b > 0.

For repeated marks with center-to-center spacings d_i, report sample count, median, interquartile range and coefficient of variation when the mean is meaningful:
CV = standard_deviation(d)/mean(d).

Regular spacing may occur in natural growth, manufactured structures and writing. It is not by itself evidence of inscription.

## 3. Multi-scale arithmetic

Construct image levels I_s at scales s. Use a documented resampling/filter method. Measure features at each scale and map coordinates back to the original image.

A candidate feature should record:
- scale of first detection;
- scale range over which it persists;
- stability of its orientation/shape;
- whether it disappears under reasonable preprocessing changes.

A feature visible only after aggressive enhancement is weaker evidence than one consistently visible in the original and independent views.

## 4. Contrast and signal-to-noise

For a region with foreground and background estimates:
C = (I_f - I_b)/(I_f + I_b), where the denominator is nonzero and intensity convention is stated.

A simple local signal-to-noise descriptor may be:
SNR = (mean_signal - mean_background)/standard_deviation_background,
where the selected regions and assumptions are recorded.

This is an image-quality statistic, not a universal biological visual threshold. Sensor noise, texture variation and compression can violate the simple model.

## 5. Orientation and continuity

For line orientations theta_i, use circular statistics because angles wrap around. Report orientation concentration and dispersion, not only arithmetic mean.

For a proposed continuous mark, record gap lengths, tangent changes, curvature estimates and occlusion. Apparent continuation across a gap is a hypothesis, not a recovered line.

## 6. Symmetry and repetition

Compare a region with its reflected or rotated counterpart using a declared metric, mask and alignment method. Report the score and baseline distribution. Natural organisms and growth patterns can be highly symmetric or periodic.

## 7. Bayesian hypothesis comparison

For candidate hypothesis H and evidence E:
P(H|E) = P(E|H)P(H)/P(E).

Use this only when prior probabilities and likelihood models are defensible and calibrated. Avoid double-counting correlated features: e.g., edge density and groove count may derive from the same pixels. If probabilities cannot be justified, publish a structured evidence table and qualitative ranking.

## 8. Signal detection and asymmetric error costs

For a binary detection task, measure hit rate, miss rate, false-alarm rate and correct-rejection rate. Report sensitivity d-prime where assumptions permit. Choose operating thresholds using the costs of false inscription claims and missed genuine marks. Publish precision-recall curves and the false-positive inscription rate on natural lookalikes.

## 9. Evidence accumulation

For sequential observations E_1...E_n, update a hypothesis only when each new observation contributes independent or properly modeled evidence. Repeated crops or filters of the same photograph are not independent observations. Multiple photographs of the same object may share correlated lighting, perspective and material effects.

## 10. TRINE/TRIKA epistemic representation

Use three-valued statuses:
+ supported by current evidence;
0 unresolved / insufficient evidence;
− contradicted by current evidence.

These statuses represent the current evidence state, not absolute truth. Preserve conventional floating-point/statistical calculations and unit-tested reference vectors. Balanced ternary is an optional representation for exact arithmetic experiments; it does not create additional evidence or make a model secure.

## 11. Example: the photographed dark ribbed object

Available image is a photograph of a display, with glare and perspective. Therefore:
- normalized region coordinates may be recorded;
- pixel distances can be measured if the original displayed image is accessible;
- physical dimensions cannot be inferred without scale;
- repeated grooves may be counted provisionally;
- material, fungal identity, burning and carving remain hypotheses;
- no script likelihood should be reported until a coherent mark sequence is isolated.

## 12. Arithmetic acceptance tests

Test zero denominators, missing scale, non-square pixels, image rotations, mirrored images, perspective changes, low contrast, compression, duplicated evidence, correlated features, missing values and uncertainty propagation. All outputs must be deterministic for fixed input and model versions where deterministic behavior is claimed.
