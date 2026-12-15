# AGENCE by SETA — iSH Edition

**SREEK FORCES · Book OS · Agence · ATLAS · SETA Console**

This package is a lightweight, iSH-compatible command-line entry point for the existing Agence by SETA repository. It targets the iSH Shell app on iPhone/iPad, which provides an Alpine Linux userspace.

## What this edition is

- A portable shell interface for browsing SETA system registries and project status.
- A local launcher for the existing Book OS / Agence repository.
- An offline-first documentation and arithmetic-workbench entry point.
- A bridge point for explicitly configured remote model providers and services.

It does **not** turn iSH into a hosted LLM, GPU, cloud server, or production agent platform. Model engines, ATLAS services, and Console services are discoverable through registries; they are only callable when their adapters, credentials, network access, and permissions are configured and tested.

## Quick start in iSH

```sh
apk update
apk add git
git clone https://github.com/setaintelteam/Agence-by-SETA.git
cd Agence-by-SETA
chmod +x ish/bin/seta ish/install.sh
sh ish/install.sh
seta
```

If the launcher directory is not on PATH, run:

```sh
export PATH="$HOME/.local/bin:$PATH"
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
| `seta atlas` | ATLAS integration status |
| `seta console` | SETA Console integration status |
| `seta arithmetic` | SETA Arithmetic / TRINE / TRIKA overview |
| `seta validate` | Run repository validation when Node/npm are installed |

## Optional Node.js validation

The shell interface works without Node.js. The full repository test suite requires the Node.js version declared by the root `package.json` (currently Node 20 or newer) and the project's npm dependencies. iSH package availability and performance vary by device and Alpine repository.

```sh
apk add nodejs npm
npm install
npm run validate:all
```

If iSH cannot provide a compatible Node.js runtime, use iSH for documentation, registry browsing, and shell workflows; run the full test suite in GitHub Actions or another supported Node 20+ environment.

## Architecture

- `bin/seta`: POSIX-shell CLI; no third-party shell framework.
- `config/engines.json`: declarative inventory of model and intelligence domains.
- `../books`, `../schemas`, `../specs`: canonical Book OS, arithmetic, and system specifications.
- `../console`: canonical SETA Console source and API contracts.
- `../src`: Agence and Book OS implementations.

## Security and operating rules

1. Never place API keys or tokens in this repository, shell history, screenshots, or shared logs.
2. Keep provider credentials in a private local configuration or approved secret store.
3. Treat remote model output as untrusted input; validate before execution.
4. Default to read-only, offline, and test modes.
5. Ask for explicit approval before writes, purchases, deployments, or other external side effects.
6. Keep a visible distinction between simulated, specified, implemented, tested, and deployed features.

## Maturity

This is an initial iSH portability slice. The shell launcher and registry are source artifacts; iSH installation, device compatibility, and full integration must be tested on a real iSH installation before claiming release readiness.
