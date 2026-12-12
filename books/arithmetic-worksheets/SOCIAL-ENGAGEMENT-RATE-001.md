# SABE Worksheet — Social Engagement Rate 001

**Worksheet ID:** `social.engagement-rate`  
**Version:** 1.0.0  
**Mode:** Offline paper / offline deterministic runtime  
**Companion machine-readable definition:** `examples/arithmetic-worksheets/engagement-rate-1.0.0.json`

## Purpose

Calculate the percentage of impressions associated with recorded reactions, comments and shares. This is a descriptive metric, not proof that a post caused an outcome or that the platform counted every interaction identically.

## A. Enter source values

Use a permitted platform export or clearly labeled practice data. Record the source and retrieval date if the values came from an online service.

| Input | Symbol | Value |
|---|---:|---:|
| Impressions | I | __________ |
| Reactions | R | __________ |
| Comments | C | __________ |
| Shares | S | __________ |

Rules: all values must be finite non-negative counts; impressions must be greater than zero. Do not substitute missing values with zero unless the source explicitly reports zero.

## B. Calculate by hand

1. Add interactions: (E = R + C + S)
2. Divide interactions by impressions: (Q = E / I)
3. Convert to percent: (ER = 100 \times Q)
4. Round the displayed answer to two decimal places.

**Your calculation**

- (E =) __________ + __________ + __________ = __________
- (Q =) __________ / __________ = __________
- (ER = 100 \times) __________ = __________ %

## C. Worked example

Practice values only:

- Impressions: 1,000
- Reactions: 80
- Comments: 10
- Shares: 10

(E = 80 + 10 + 10 = 100)

(ER = 100 \times (100 / 1{,}000) = 10.00\%)

## D. Calculator/runtime card

Choose the companion worksheet `social.engagement-rate@1.0.0`. Enter the four values and run in **Offline** mode. The runtime returns the result, input values, worksheet version and output unit. Compare its result with the hand calculation above.

## E. Online data workflow (future connector phase)

When an authorized provider adapter is implemented, the book may request a read of permitted Page or analytics data. The runtime must show the provider, account/Page, exact fields, timestamp and source record before calculation. This worksheet does not authorize account access or publishing. No live Facebook, Google or other connector is included in this version.

## F. Record and review

- Source/provider: ______________________________________
- Source record or export reference: ______________________
- Retrieved at (UTC): ____________________________________
- Worksheet version: 1.0.0
- Result: _____________________________________________
- Reviewer / notes: _____________________________________

**Interpretation caution:** compare like-for-like periods and platform definitions. Do not infer causation from this percentage alone.
