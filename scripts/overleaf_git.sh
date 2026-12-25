#!/usr/bin/env bash
set -euo pipefail

if [[ ! ${OVERLEAF_GIT_URL:-} =~ ^https://git\.overleaf\.com/[a-f0-9]{24}/?$ ]]; then
  echo 'Set OVERLEAF_GIT_URL to the Overleaf project Git URL without credentials.' >&2
  exit 1
fi
: "${OVERLEAF_GIT_TOKEN:?Set the OVERLEAF_GIT_TOKEN Actions secret}"

askpass=$(mktemp)
trap 'rm -f "$askpass"' EXIT
cat > "$askpass" <<'ASKPASS'
#!/bin/sh
printf '%s\n' "$OVERLEAF_GIT_TOKEN"
ASKPASS
chmod 700 "$askpass"
export GIT_ASKPASS="$askpass" GIT_TERMINAL_PROMPT=0

case "$1" in
  clone)
    git -c credential.helper= -c credential.username=git clone "$OVERLEAF_GIT_URL" "$2"
    ;;
  push)
    git -C "$2" -c credential.helper= -c credential.username=git push "$OVERLEAF_GIT_URL" HEAD
    ;;
  *)
    echo 'Expected clone or push and the path to the CV checkout.' >&2
    exit 2
    ;;
esac
