#!/usr/bin/env bash
# Generate Book Page images for Buddhism, Civic Education and History from the
# textbook PDFs already in public/assets/aistudio/.
#
# These images are generated during the GitHub Pages build instead of being
# committed as 380 binary files. Printed page 1 is PDF page 11 in all three
# books (verified offset +10). Output: public/textbook-pages/<subject>/pNNN.jpg
# where NNN is the printed page number, width 638px, JPEG quality 72.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

# The GitHub Pages runner does not preinstall poppler-utils; install it there.
# Locally, install poppler-utils yourself if pdftoppm is missing.
if ! command -v pdftoppm >/dev/null 2>&1; then
  if command -v sudo >/dev/null 2>&1 && command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update
    sudo apt-get install -y poppler-utils
  else
    echo "pdftoppm is required to generate book pages. Install poppler-utils." >&2
    exit 1
  fi
fi

generate() {
  local subject="$1" pdf="$2" printed_pages="$3" offset="$4"
  local out_dir="public/textbook-pages/$subject"
  # Skip when a previous step in this build already generated every page.
  if [ -d "$out_dir" ]; then
    local existing
    existing="$(find "$out_dir" -name 'p*.jpg' | wc -l | tr -d ' ')"
    if [ "$existing" -eq "$printed_pages" ]; then
      echo "Book pages already generated for $subject ($existing)"
      return 0
    fi
  fi
  local first_pdf=$((1 + offset))
  local last_pdf=$((printed_pages + offset))
  mkdir -p "$out_dir"
  local tmp_dir
  tmp_dir="$(mktemp -d)"
  pdftoppm -f "$first_pdf" -l "$last_pdf" -jpeg -jpegopt quality=72 \
    -scale-to-x 638 -scale-to-y -1 "$pdf" "$tmp_dir/p"
  local f base num printed
  for f in "$tmp_dir"/p-*.jpg; do
    base="$(basename "$f" .jpg)"
    num="${base#p-}"
    printed=$((10#$num - offset))
    printf -v printed "%03d" "$printed"
    mv "$f" "$out_dir/p$printed.jpg"
  done
  rmdir "$tmp_dir"
  local count
  count="$(find "$out_dir" -name 'p*.jpg' | wc -l | tr -d ' ')"
  if [ "$count" -ne "$printed_pages" ]; then
    echo "Book page generation failed for $subject: expected $printed_pages, got $count" >&2
    exit 1
  fi
  echo "Generated $count $subject book pages"
}

generate buddhism "public/assets/aistudio/bud g-8.pdf" 153 10
generate civic "public/assets/aistudio/civic g-8 S.pdf" 149 10
generate history "public/assets/aistudio/history G-8 S.pdf" 78 10
