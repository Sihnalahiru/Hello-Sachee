#!/usr/bin/env python3
"""Textbook figure images for study notes.

Two modes:
  scan     (local only) Inspect the 13 textbook PDFs with `pdfimages -list`,
           filter decorative/tiny/repeated/blank images, map each figure to
           its lesson by printed page range, and write the committed text
           manifest src/data/lessonImages.json. Needs /tmp/lessons.jsonl
           from scripts/dump-lessons.ts.
  generate (deploy) Read the manifest, extract the listed embedded images
           per page with pdfimages, convert to JPEG (max width 900) into
           public/lesson-images/<lessonId>/imgNN.jpg. Image binaries are
           generated in the Pages build, never committed (snapshot push is
           text-only), exactly like book pages.

Filters: real figures only — display size >= 1.1in x 0.7in, area >= 1.2 sq in,
aspect 0.25-4.5 (drops header banners), >= 140x100 px, not a full page,
object not repeated on >5 pages (decorative), not near-blank (frames/masks),
printed page inside a lesson range, max 12 figures per lesson (largest first).
"""
import json, os, re, subprocess, sys, tempfile
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_DIR = os.path.join(ROOT, "public/assets/aistudio")
MANIFEST = os.path.join(ROOT, "src/data/lessonImages.json")
OUT_DIR = os.path.join(ROOT, "public/lesson-images")

# folder -> (pdf filename, printed-page offset: pdf page = printed + offset)
BOOKS = {
    "pb": ("en_PB_g-8_6ef4b4b2.pdf", 14),
    "wb": ("english_WB_g-8_06881848.pdf", 10),
    "sci1": ("science_P-I_G8_S_bdcd7f41.pdf", 10),
    "sci2": ("science_8_II_S_222179b9.pdf", 10),
    "buddhism": ("bud g-8.pdf", 10),
    "civic": ("civic g-8 S.pdf", 10),
    "history": ("history G-8 S.pdf", 10),
    "maths1": ("maths g-8 p-I S.pdf", 10),
    "maths2": ("maths g-8 p-II S.pdf", 10),
    "sinhala": ("sinhala G-8.pdf", 10),
    "geography": ("geo 8 S.pdf", 10),
    "ict": ("Grade 8 - ICT_CTP.pdf", 8),
    "ictwb": ("Information Communication_G8 S.pdf", 8),
}
BOOK_LABEL_SI = {
    "pb": "ඉංග්‍රීසි පෙළපොත", "wb": "ඉංග්‍රීසි වැඩපොත",
    "sci1": "විද්‍යාව පෙළපොත", "sci2": "විද්‍යාව පෙළපොත",
    "buddhism": "බුද්ධ ධර්මය පෙළපොත", "civic": "පුරවැසි අධ්‍යාපනය පෙළපොත",
    "history": "ඉතිහාසය පෙළපොත", "maths1": "ගණිතය පෙළපොත",
    "maths2": "ගණිතය පෙළපොත", "sinhala": "සිංහල පෙළපොත",
    "geography": "භූගෝල විද්‍යාව පෙළපොත", "ict": "ICT පෙළපොත",
    "ictwb": "ICT වැඩපොත",
}
MAX_PER_LESSON = 12


def list_images(pdf_path):
    out = subprocess.run(["pdfimages", "-list", pdf_path],
                         capture_output=True, text=True, check=True).stdout
    rows = []
    for line in out.splitlines()[2:]:
        p = line.split()
        if len(p) < 14:
            continue
        try:
            rows.append({
                "page": int(p[0]), "num": int(p[1]), "type": p[2],
                "w": int(p[3]), "h": int(p[4]),
                "xppi": int(p[12]), "yppi": int(p[13]),
                "obj": p[10],
            })
        except ValueError:
            continue
    return rows


def extract_page(pdf_path, pdf_page, tmp):
    """Extract one page's images; returns {local_index: path} where
    local_index = global num - first num on that page."""
    # -j passes JPEGs through untouched (fast); other encodings become
    # ppm/pgm/pbm. PNG recompression of every image is far slower.
    subprocess.run(["pdfimages", "-j", "-f", str(pdf_page), "-l", str(pdf_page),
                    pdf_path, os.path.join(tmp, "im")],
                   check=True, capture_output=True)
    extracted = {}
    for name in os.listdir(tmp):
        m = re.match(r"im-(\d+)\.(jpg|ppm|pgm|pbm|png)$", name)
        if m:
            extracted[int(m.group(1))] = os.path.join(tmp, name)
    return extracted


def page_caption(pdf_path, pdf_page):
    """Best-effort textbook caption (Figure/Fig. line) from page text.
    Sinhala books use legacy FM-font encoding, so this only ever matches
    English captions; callers fall back to a lesson-based Sinhala caption."""
    try:
        out = subprocess.run(
            ["pdftotext", "-f", str(pdf_page), "-l", str(pdf_page), pdf_path, "-"],
            capture_output=True, text=True, timeout=30).stdout
    except Exception:
        return None
    for line in out.splitlines():
        s = line.strip()
        if re.match(r"^(Figure|Fig\.?|Plate|Map|Table)\s*\d", s) and 8 < len(s) < 140:
            if sum(c.isalpha() for c in s) > 6:
                return s
    return None


def is_blank(path):
    """Decorative frames/masks extract as near-blank images; drop them."""
    try:
        from PIL import Image, ImageStat
        im = Image.open(path).convert("L")
        im.thumbnail((200, 200))
        stat = ImageStat.Stat(im)
        px = list(im.getdata())
        nonwhite = sum(1 for v in px if v < 240) / max(1, len(px))
        return stat.stddev[0] < 10 or nonwhite < 0.01
    except Exception:
        return False


def scan():
    lessons = [json.loads(l) for l in open("/tmp/lessons.jsonl")]
    page_lesson = {}
    for les in lessons:
        wb_folder = les.get("wb") or ("wb" if les["sub"] == "english" else None)
        for folder, rng in ((les.get("pb"), les.get("pbRange")),
                            (wb_folder, les.get("wbRange"))):
            if folder and rng:
                for printed in range(rng[0], rng[1] + 1):
                    page_lesson.setdefault((folder, printed), les)

    per_lesson = defaultdict(list)
    stats = Counter()
    page_first_num = {}
    for folder, (pdf_name, offset) in BOOKS.items():
        pdf_path = os.path.join(PDF_DIR, pdf_name)
        rows = list_images(pdf_path)
        for r in rows:
            key = (folder, r["page"])
            if key not in page_first_num or r["num"] < page_first_num[key]:
                page_first_num[key] = r["num"]
        obj_pages = Counter(r["obj"] for r in rows if r["type"] == "image")
        seen_obj = set()
        for r in rows:
            if r["type"] != "image":
                continue
            printed = r["page"] - offset
            les = page_lesson.get((folder, printed))
            if not les or r["xppi"] <= 0 or r["yppi"] <= 0:
                continue
            dw, dh = r["w"] / r["xppi"], r["h"] / r["yppi"]
            aspect = dw / dh if dh else 99
            if (dw < 1.1 or dh < 0.7 or dw * dh < 1.2 or aspect < 0.25
                    or aspect > 4.5 or r["w"] < 140 or r["h"] < 100
                    or (dw > 7.2 and dh > 9.0)):
                stats["filtered_size"] += 1
                continue
            if obj_pages[r["obj"]] > 5:
                stats["filtered_repeated"] += 1
                continue
            if r["obj"] in seen_obj:
                stats["filtered_duplicate"] += 1
                continue
            seen_obj.add(r["obj"])
            per_lesson[les["id"]].append({
                "folder": folder, "pdfPage": r["page"], "num": r["num"],
                "printedPage": printed, "area": round(dw * dh, 2),
            })

    # Drop blank decorative frames/masks by inspecting extracted pixels.
    by_page = defaultdict(list)
    for imgs in per_lesson.values():
        for im in imgs:
            by_page[(im["folder"], im["pdfPage"])].append(im)

    def check_page(item):
        (folder, pdf_page), imgs = item
        pdf_path = os.path.join(PDF_DIR, BOOKS[folder][0])
        with tempfile.TemporaryDirectory() as tmp:
            extracted = extract_page(pdf_path, pdf_page, tmp)
            for im in imgs:
                local = im["num"] - page_first_num.get((folder, pdf_page), im["num"])
                src = extracted.get(local)
                im["blank"] = (src is None) or is_blank(src)

    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(check_page, by_page.items()))
    stats["filtered_blank"] = sum(
        1 for imgs in per_lesson.values() for i in imgs if i.get("blank"))
    for lid in list(per_lesson):
        per_lesson[lid] = [i for i in per_lesson[lid] if not i.get("blank")]

    caption_cache = {}
    caption_pages = {(im["folder"], im["pdfPage"])
                     for imgs in per_lesson.values() for im in imgs}

    def fetch_caption(key):
        folder, pdf_page = key
        caption_cache[key] = page_caption(
            os.path.join(PDF_DIR, BOOKS[folder][0]), pdf_page)

    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(fetch_caption, caption_pages))

    manifest = {}
    for les in lessons:
        imgs = per_lesson.get(les["id"], [])
        if len(imgs) > MAX_PER_LESSON:
            imgs = sorted(imgs, key=lambda i: -i["area"])[:MAX_PER_LESSON]
        imgs.sort(key=lambda i: (i["folder"], i["pdfPage"], i["num"]))
        entries = []
        for idx, im in enumerate(imgs):
            rng = les["pbRange"] if im["folder"] == les.get("pb") else (
                les.get("wbRange") or les["pbRange"])
            span = max(1, rng[1] - rng[0] + 1)
            frac = (im["printedPage"] - rng[0]) / span
            note_index = min(max(0, les["notes"] - 1),
                             int(frac * les["notes"])) if les["notes"] else 0
            caption = caption_cache.get((im["folder"], im["pdfPage"]))
            entries.append({
                "file": f"img{idx + 1:02d}.jpg",
                "folder": im["folder"], "pdfPage": im["pdfPage"], "num": im["num"],
                "pageFirstNum": page_first_num.get(
                    (im["folder"], im["pdfPage"]), im["num"]),
                "printedPage": im["printedPage"], "noteIndex": note_index,
                "captionSi": (
                    f"{BOOK_LABEL_SI[im['folder']]} — {les['titleSi']} "
                    f"(මුද්‍රිත පිටුව {im['printedPage']})"),
                **({"captionEn": caption} if caption else {}),
            })
        if entries:
            manifest[les["id"]] = entries
        stats[f"lessons_{les['sub']}"] += 1 if entries else 0
        stats[f"images_{les['sub']}"] += len(entries)

    with open(MANIFEST, "w") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1, sort_keys=True)
    total = sum(len(v) for v in manifest.values())
    print(f"Manifest: {total} images across {len(manifest)} lessons -> {MANIFEST}")
    for k in sorted(stats):
        print(f"  {k}: {stats[k]}")


def generate():
    if not os.path.exists(MANIFEST):
        print("No lesson image manifest; skipping.", file=sys.stderr)
        return
    manifest = json.load(open(MANIFEST))
    wanted = [(lid, e) for lid, entries in manifest.items() for e in entries]
    missing = [(lid, e) for lid, e in wanted
               if not os.path.exists(os.path.join(OUT_DIR, lid, e["file"]))]
    if not missing:
        print(f"Lesson images already generated ({len(wanted)})")
        return
    from PIL import Image
    by_page = defaultdict(list)
    for lid, e in missing:
        by_page[(e["folder"], e["pdfPage"])].append((lid, e))

    def gen_page(item):
        (folder, pdf_page), items = item
        pdf_path = os.path.join(PDF_DIR, BOOKS[folder][0])
        made = 0
        with tempfile.TemporaryDirectory() as tmp:
            extracted = extract_page(pdf_path, pdf_page, tmp)
            for lid, e in items:
                src = extracted.get(e["num"] - e.get("pageFirstNum", e["num"]))
                if not src:
                    print(f"WARNING missing image {lid} {e}", file=sys.stderr)
                    continue
                try:
                    im = Image.open(src)
                    im.load()
                except Exception:
                    # Rare encoding PIL cannot read: re-extract page as PNG.
                    with tempfile.TemporaryDirectory() as tmp2:
                        subprocess.run(
                            ["pdfimages", "-png", "-f", str(pdf_page),
                             "-l", str(pdf_page), pdf_path,
                             os.path.join(tmp2, "im")],
                            check=True, capture_output=True)
                        local = e["num"] - e.get("pageFirstNum", e["num"])
                        png = os.path.join(tmp2, f"im-{local:03d}.png")
                        if not os.path.exists(png):
                            print(f"WARNING unreadable image {lid} {e}",
                                  file=sys.stderr)
                            continue
                        im = Image.open(png)
                        im.load()
                if im.mode == "CMYK":
                    # Adobe CMYK JPEGs store inverted channels.
                    bands = [b.point(lambda v: 255 - v) for b in im.split()]
                    im = Image.merge("CMYK", bands).convert("RGB")
                elif im.mode in ("RGBA", "LA", "P"):
                    im = im.convert("RGBA")
                    bg = Image.new("RGB", im.size, (255, 255, 255))
                    bg.paste(im, mask=im.split()[-1])
                    im = bg
                else:
                    im = im.convert("RGB")
                if im.width > 900:
                    im = im.resize((900, int(im.height * 900 / im.width)),
                                   Image.LANCZOS)
                out = os.path.join(OUT_DIR, lid, e["file"])
                os.makedirs(os.path.dirname(out), exist_ok=True)
                im.save(out, "JPEG", quality=78)
                made += 1
        return made

    with ThreadPoolExecutor(max_workers=8) as pool:
        done = sum(pool.map(gen_page, by_page.items()))
    print(f"Generated {done} lesson images ({len(wanted)} in manifest)")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "generate"
    scan() if mode == "scan" else generate()
