#!/usr/bin/env bash
# Usage: scripts/package-hls.sh <slug> <input video>   ->   out/<slug>/
set -euo pipefail
[ $# -eq 2 ] || { echo "Usage: $0 <slug> <input video>" >&2; exit 1; }
exec node scripts/package-hls.mjs "$1" "$2"
