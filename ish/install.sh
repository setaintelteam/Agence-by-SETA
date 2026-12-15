#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
BIN_DIR="${HOME:-/root}/.local/bin"
mkdir -p "$BIN_DIR"
chmod +x "$ROOT/ish/bin/seta"
ln -sf "$ROOT/ish/bin/seta" "$BIN_DIR/seta"
printf 'Installed launcher: %s/seta\n' "$BIN_DIR"
case ":$PATH:" in
  *":$BIN_DIR:"*) ;;
  *) printf 'Add this to your shell profile if needed:\nexport PATH="%s:$PATH"\n' "$BIN_DIR" ;;
esac
printf 'Try: seta help\n'
