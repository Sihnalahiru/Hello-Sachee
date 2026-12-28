#!/usr/bin/env bash
set -euo pipefail

ROOT="${GITHUB_WORKSPACE:-$(pwd)}"
OUT="${ROOT}/artifacts/grade8-source-extraction"
TMP="${RUNNER_TEMP:-/tmp}/grade8-pdf-ocr"
mkdir -p "$OUT" "$TMP"

declare -a FILES=(
  "buddhism|public/assets/aistudio/bud g-8.pdf"
  "civic|public/assets/aistudio/civic g-8 S.pdf"
  "history|public/assets/aistudio/history G-8 S.pdf"
)

SUMMARY="$OUT/manifest.tsv"
printf 'subject\tfile\tpages\tlayout_words\tlayout_characters\tocr_words\tfont_report\tocr_file\n' > "$SUMMARY"

for entry in "${FILES[@]}"; do
  subject="${entry%%|*}"
  rel="${entry#*|}"
  pdf="$ROOT/$rel"
  if [[ ! -s "$pdf" ]]; then
    echo "Missing source PDF: $rel" >&2
    exit 1
  fi

  text_file="$OUT/$subject.txt"
  ocr_file="$OUT/$subject.sinhala-ocr.txt"
  pdfinfo "$pdf" > "$OUT/$subject.pdfinfo.txt"
  pdffonts "$pdf" > "$OUT/$subject.fonts.txt"
  pdftotext -layout "$pdf" "$text_file"
  pages="$(pdfinfo "$pdf" | awk -F: '/^Pages:/ {gsub(/ /,"",$2); print $2}')"
  words="$(wc -w < "$text_file" | tr -d ' ')"
  chars="$(wc -m < "$text_file" | tr -d ' ')"

  if [[ -z "$pages" || "$pages" -lt 1 || "$words" -lt 100 || "$chars" -lt 500 ]]; then
    echo "Extraction appears incomplete for $subject (pages=$pages words=$words chars=$chars)" >&2
    exit 1
  fi

  # Keep the original layout extraction for audit, but use rendered-page OCR
  # as the candidate Unicode Sinhala source when legacy font encoding is present.
  : > "$ocr_file"
  page_dir="$TMP/$subject"
  mkdir -p "$page_dir"
  for ((page=1; page<=pages; page++)); do
    prefix="$page_dir/page"
    pdftoppm -f "$page" -l "$page" -r 220 -gray -png -singlefile "$pdf" "$prefix" >/dev/null 2>&1
    image="$prefix.png"
    if [[ ! -s "$image" ]]; then
      echo "Could not render $subject page $page" >&2
      exit 1
    fi
    printf '\n\n===== PAGE %s =====\n' "$page" >> "$ocr_file"
    tesseract "$image" stdout -l sin+eng --psm 6 2>/dev/null >> "$ocr_file"
    rm -f "$image"
  done
  rmdir "$page_dir" 2>/dev/null || true

  ocr_words="$(wc -w < "$ocr_file" | tr -d ' ')"
  if [[ "$ocr_words" -lt 100 ]]; then
    echo "Sinhala OCR produced too little text for $subject ($ocr_words words)" >&2
    exit 1
  fi
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$subject" "$rel" "$pages" "$words" "$chars" "$ocr_words" "$subject.fonts.txt" "$subject.sinhala-ocr.txt" >> "$SUMMARY"
  echo "Processed $subject: $pages pages, $words layout words, $ocr_words OCR words"
done

echo "Source extraction, font inventory and Sinhala OCR completed."
cat "$SUMMARY"
