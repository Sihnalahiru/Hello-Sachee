#!/usr/bin/env bash
# Generate Book Page images from the textbook PDFs already in
# public/assets/aistudio/ (Buddhism, Civic, History, Mathematics I/II,
# Sinhala, Geography, ICT reading book + workbook).
#
# These images are generated during the GitHub Pages build instead of being
# committed as binary files. Offsets verified against chapter title pages:
# +10 for Buddhism/Civic/History/Maths I/Maths II/Sinhala/Geography,
# +8 for both ICT books. Output: public/textbook-pages/<folder>/pNNN.jpg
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
generate maths1 "public/assets/aistudio/maths g-8 p-I S.pdf" 171 10
generate maths2 "public/assets/aistudio/maths g-8 p-II S.pdf" 172 10
generate sinhala "public/assets/aistudio/sinhala G-8.pdf" 196 10
generate geography "public/assets/aistudio/geo 8 S.pdf" 65 10
generate ict "public/assets/aistudio/Grade 8 - ICT_CTP.pdf" 90 8
generate ictwb "public/assets/aistudio/Information Communication_G8 S.pdf" 58 8
