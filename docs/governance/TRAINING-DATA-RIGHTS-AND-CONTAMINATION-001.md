# Training Data Rights and Contamination Governance 001

**Status:** Implemented policy evaluator and schema; not a legal determination or production data-loss-prevention system.

## Core rule

Publicly accessible does not mean licensed for model training. Every artifact must have a recorded source, immutable revision or content hash, intended use, rights basis, privacy screening, contamination assessment and human review. Missing evidence produces review, not permission.

## Separate permissions

- Evaluation permission does not imply training permission.
- Training permission does not imply redistribution permission.
- A model-card license string is a lead for legal review, not approval.
- Written permission must identify the artifact, permitted use, scope and evidence reference.
- Public-domain claims require a documented basis and jurisdiction-aware review.
- Original synthetic data may use the synthetic-origin basis only when provenance supports that claim.

## Dataset and benchmark split protection

- Training records may use only the train or not_applicable split.
- Protected evaluation/test records must not be moved into training corpora.
- Contamination not_assessed or suspected produces review; confirmed denies use.
- Keep protected evaluation datasets access-controlled and excluded from distillation, prompt-example harvesting and synthetic regeneration.
- Record benchmark IDs and overlap method. Hash matching alone is insufficient for semantic contamination; use exact hashes, normalized text and paraphrase/semantic similarity checks appropriate to the risk.

## Privacy and consent

- The current evaluator denies records marked as containing personal or sensitive data. It does not implement de-identification approval.
- Restricted data classifications and failed privacy screening deny use.
- If consent is required, it must be granted for the exact purpose and scope; pending or withdrawn consent cannot pass.
- Data minimization and retention/deletion controls remain separate required production capabilities.

## Evaluator outcomes

- allow: requested use has approved rights, compatible license review, privacy screening, contamination clearance and human approval.
- review: required evidence is unknown, pending or incomplete.
- deny: prohibited rights, restricted license, withdrawn consent, detected personal/sensitive data, failed privacy screen, confirmed benchmark contamination or rejected human review.

The pure evaluator is deterministic and has no authority to fetch, move, train on, publish or delete data. A production pipeline must re-evaluate current rights and revocations at use time and append tamper-evident audit events.

## Run

- npm run validate:training-data-eligibility
- The synthetic fixture is original placeholder data, not a real dataset or permission grant.
