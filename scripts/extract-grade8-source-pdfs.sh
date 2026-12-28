#!/usr/bin/env bash
set -euo pipefail

ROOT="${GITHUB_WORKSPACE:-$(pwd)}"
OUT="${ROOT}/artifacts/grade8-source-extraction"
mkdir -p "$OUT"

declare -a FILES=(
  "buddhism|public/assets/aistudio/bud g-8.pdf"
  "civic|public/assets/aistudio/civic g-8 S.pdf"
  "history|public/assets/aistudio/history G-8 S.pdf"
)

SUMMARY="$OUT/manifest.tsv"
printf 'subject\tfile\tpages\twords\tcharacters\ttext_file\n' > "$SUMMARY"

for entry in "${FILES[@]}"; do
  subject="${entry%%|*}"
  rel="${entry#*|}"
  pdf="$ROOT/$rel"
  if [[ ! -s "$pdf" ]]; then
    echo "Missing source PDF: $rel" >&2
    exit 1
  fi

  text_file="$OUT/$subject.txt"
  pdfinfo "$pdf" > "$OUT/$subject.pdfinfo.txt"
  pdftotext -layout "$pdf" "$text_file"
  pages="$(pdfinfo "$pdf" | awk -F: '/^Pages:/ {gsub(/ /,"",$2); print $2}')"
  words="$(wc -w < "$text_file" | tr -d ' ')"
  chars="$(wc -m < "$text_file" | tr -d ' ')"

  if [[ -z "$pages" || "$pages" -lt 1 || "$words" -lt 100 || "$chars" -lt 500 ]]; then
    echo "Extraction appears incomplete for $subject (pages=$pages words=$words chars=$chars)" >&2
    exit 1
  fi
  printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$subject" "$rel" "$pages" "$words" "$chars" "$subject.txt" >> "$SUMMARY"
  echo "Extracted $subject: $pages pages, $words words"
done

echo "All three source PDFs extracted successfully."
cat "$SUMMARY"
