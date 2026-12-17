# Six-Platform Package Readiness and Provenance

## Supported targets and package families

| Target | Candidate formats | Example distribution channels |
|---|---|---|
| iOS | IPA | TestFlight, App Store |
| iPadOS | IPA | TestFlight, App Store |
| macOS | PKG, DMG, app archive | Notarized direct, Mac App Store |
| Android | AAB, APK | Play internal, closed, production tracks |
| Windows | MSIX, MSI, EXE | Microsoft Store, signed direct |
| Linux | DEB, RPM, AppImage, Flatpak | Package repositories, Flathub, direct |

This is a planning matrix, not a statement that any package exists or that all channels are currently available to the project.

## Minimum evidence model

Each platform profile declares expected package formats, minimum evidence categories, signing requirement, and intended distribution channels. Source commit and SHA-256 are mandatory for every target. Depending on platform, the profile also calls for build logs, dependency inventory/SBOM, privacy and accessibility review, smoke tests, and installer metadata.

## Provenance record

The provenance schema captures source commit, artifact filename and digest, builder identity status, build timestamps, workflow run identifier, digest/signature check states, review state, and a hard-false publication authorization field.

A provenance record is a claim, not self-authenticating proof. Trust requires independent verification of the workflow identity, source checkout, build environment, digest, signature chain, and log retention. Do not mark builder identity verified merely because a record says so.

## Offline validation

Run:

```sh
npm run validate:platform-profiles
npm run validate:provenance
```

These checks validate the requirements fixture and provenance record shape. They do not parse native installers, inspect executable code, verify platform signatures, or contact app stores.

## Safety and next gates

No secrets, signing keys, account tokens, or publication permissions belong in these files. Keep signing in platform-native protected environments after explicit approval. Production distribution remains disabled. The next technical gate is adding offline package-container metadata parsers and CI-produced attestations, with human review before any store integration.
