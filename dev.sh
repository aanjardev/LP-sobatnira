#!/bin/sh
set -eu
cd -- "$(dirname -- "$0")"
if command -v node >/dev/null 2>&1; then
  exec node node_modules/vite/bin/vite.js --host 127.0.0.1 "$@"
fi
exec "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" node_modules/vite/bin/vite.js --host 127.0.0.1 "$@"
