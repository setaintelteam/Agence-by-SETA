# AGENCE by SETA — iSH Edition

**SREEK FORCES · Book OS · Agence · ATLAS · SETA Console · Intramesh · Extramesh**

This package is a lightweight, iSH-compatible command-line entry point for the existing Agence by SETA repository. It targets the iSH Shell app on iPhone/iPad, which provides an Alpine Linux userspace.

## What this edition is

- A portable, touch-friendly terminal interface for SETA system registries and project status.
- A local launcher for Book OS, Agence, ATLAS, and SETA Console interfaces.
- An identity architecture centered on SETA Vera Key, with planned ID.me and Login.gov federation.
- An offline-first entry point for Intramesh (private internal services) and Extramesh (controlled external connectivity).
- A bridge point for explicitly configured remote model providers and services.

This is not yet a deployed identity broker, live mesh network, hosted LLM, GPU, cloud server, or production agent platform. External providers and services are callable only after their adapters, registrations, credentials, permissions, endpoints, and tests are in place.

## Quick start in iSH

```sh
apk update
apk add git
git clone https://github.com/setaintelteam/Agence-by-SETA.git
cd Agence-by-SETA
chmod +x ish/bin/seta ish/install.sh
sh ish/install.sh
export PATH="$HOME/.local/bin:$PATH"
seta
```

To keep the source current:

```sh
cd ~/Agence-by-SETA
git pull --ff-only
```

## Commands

| Command | Purpose |
|---|---|
| `seta` | Branded landing screen |
| `seta help` | Command guide |
| `seta status` | Local capability and runtime status |
| `seta books` | Book OS catalogue entry point |
| `seta engines` | LLM and intelligence-engine registry |
| `seta identity` | SETA Vera Key and identity-provider readiness |
| `seta atlas` | iSH ATLAS interface status |
| `seta console` | iSH SETA Console interface status |
| `seta intramesh` | Private internal mesh status |
| `seta extramesh` | Controlled external mesh status |
| `seta mesh` | Combined Intramesh/Extramesh overview |
| `seta arithmetic` | SETA Arithmetic / TRINE / TRIKA overview |
| `seta validate` | Run repository validation when Node/npm are installed |

## Identity and security

SETA Vera Key is the canonical SETA identity abstraction. ID.me and Login.gov are planned optional federated identity providers. Their passwords must never be collected by SETA. Federation must use each provider's approved protocol and application registration, with strict callback/token validation. A successful external login does not automatically grant SETA roles.

Never place API keys, passwords, private keys, client secrets, refresh tokens, or bearer tokens in this repository or shell history. iSH is not assumed to expose iOS Secure Enclave/Keychain APIs. Production key custody requires a vetted broker or native companion with appropriate secure storage.

## Mesh model

- **Intramesh:** private internal services, member communications, and service-to-service traffic. Default deny; identity and explicit authorization required.
- **Extramesh:** controlled external gateways for approved providers, public services, and partner integrations. Egress is policy-controlled, encrypted, and audited.
- Intramesh is not automatically reachable from Extramesh. Network location alone never establishes trust.

## Optional Node.js validation

The shell interface works without Node.js. The full repository test suite requires the Node.js version declared by the root `package.json` (currently Node 20 or newer) and the project's npm dependencies. iSH package availability and performance vary by device and Alpine repository.

```sh
apk add nodejs npm
npm install
npm run validate:all
```

If iSH cannot provide a compatible Node.js runtime, use iSH for documentation, registry browsing, and shell workflows; run the full test suite in GitHub Actions or another supported Node 20+ environment.

## Maturity

This is an initial iSH portability and architecture slice. The CLI and registries are source artifacts; iSH installation, device compatibility, provider federation, ATLAS/Console live endpoints, and mesh deployment must be tested before claiming production readiness. See [ISH-EDITION-001](../docs/architecture/ISH-EDITION-001.md) and [ISH-002](../docs/architecture/ISH-002-IDENTITY-INTERFACES-MESH.md).
