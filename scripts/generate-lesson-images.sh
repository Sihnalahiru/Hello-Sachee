#!/usr/bin/env bash
# Generate textbook figure images for study notes from the committed
# manifest (src/data/lessonImages.json) + textbook PDFs.
# Binaries are generated in the Pages build, never committed.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

need_install=0
command -v pdfimages >/dev/null 2>&1 || need_install=1
python3 -c "import PIL" >/dev/null 2>&1 || need_install=1
if [ "$need_install" -eq 1 ]; then
  if command -v sudo >/dev/null 2>&1 && command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update
    sudo apt-get install -y poppler-utils python3-pil
  else
    echo "pdfimages (poppler-utils) and python3-pil are required to generate lesson images." >&2
    exit 1
  fi
fi

python3 scripts/lesson-images.py generate
