#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
case "$(uname -s):$(uname -m)" in
  Linux:x86_64) platform=linux-x86_64 ;;
  Darwin:arm64) platform=darwin-arm64 ;;
  *) echo "Unsupported platform; extend .harness/tools.tsv with reviewed checksums" >&2; exit 1 ;;
esac
requested=("$@")
if [[ ${#requested[@]} -eq 0 ]]; then requested=(ael stla openspec); fi
for name in "${requested[@]}"; do
  case "$name" in
    ael|stla|openspec) ;;
    *) echo "Unknown harness tool: $name" >&2; exit 1 ;;
  esac
done
mkdir -p .harness/bin .harness/cache
while IFS=$'\t' read -r tool target url expected; do
  [[ "$tool" == \#* || "$target" != "$platform" ]] && continue
  selected=false
  for name in "${requested[@]}"; do
    if [[ "$name" == "$tool" ]]; then selected=true; break; fi
  done
  [[ "$selected" == true ]] || continue
  archive=".harness/cache/$tool-$platform.tar.gz"
  if [[ ! -f "$archive" ]]; then
    curl --fail --location --silent --show-error --connect-timeout 20 --max-time 180 "$url" -o "$archive.tmp"
    mv "$archive.tmp" "$archive"
  fi
  actual="$(shasum -a 256 "$archive" | awk '{print $1}')"
  [[ "$actual" == "$expected" ]] || { echo "Checksum mismatch: $tool" >&2; exit 1; }
  unpack="$(mktemp -d)"
  tar -xzf "$archive" -C "$unpack"
  if [[ "$tool" = stla ]]; then
    mkdir -p .harness/bin/stla-dist
    cp -R "$unpack/stla/." .harness/bin/stla-dist/
    ln -sfn "stla-dist/stla" .harness/bin/stla
  else
    cp "$unpack/$tool" ".harness/bin/$tool"
    chmod +x ".harness/bin/$tool"
  fi
  rm -rf "$unpack"
done < .harness/tools.tsv
for name in "${requested[@]}"; do
  [[ -x ".harness/bin/$name" ]] || { echo "No verified archive for $name on $platform" >&2; exit 1; }
  OPENSPEC_TELEMETRY=0 ".harness/bin/$name" --version
done
