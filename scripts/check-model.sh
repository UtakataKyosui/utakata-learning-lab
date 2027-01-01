#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
checker="${STLA:-$PWD/.harness/bin/stla}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp formal/attempts/Attempt.{tla,cfg} "$tmp/"
(cd "$tmp" && "$checker" tlc Attempt -workers 1)
