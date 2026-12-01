"""Post a ready-made carousel from content/carousels/<name>/ (01.jpg, 02.jpg, ..., caption.txt, optional collab.txt).
Usage: python carousel.py <name>   (dispatch job "carousel" with payload <name>)."""
import os, sys, json, pathlib, tempfile, shutil
import ig, media_host

ROOT = pathlib.Path(__file__).resolve().parent.parent
name = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get("PAYLOAD", "")).strip()
d = ROOT / "content" / "carousels" / name
if not name or not d.is_dir():
    sys.exit(f"No carousel folder content/carousels/{name!r}")
done = d / "posted.txt"
if done.exists() and not os.environ.get("FORCE"):
    print(f"Already posted: {done.read_text().strip()}"); sys.exit(0)
slides = sorted(p for p in d.iterdir() if p.suffix.lower() in (".jpg", ".jpeg"))
cap = (d / "caption.txt").read_text().strip()
collab = [u.strip().lstrip("@") for u in (d / "collab.txt").read_text().split()] if (d / "collab.txt").exists() else None
work = pathlib.Path(tempfile.mkdtemp())
files = []
for i, s in enumerate(slides, 1):
    t = work / f"{name}_{i:02d}.jpg"; shutil.copy(s, t); files.append(t)
urls = media_host.host_files(files, work)
import time, urllib.request
for u in urls:  # raw.githubusercontent can 404 for a bit right after the push
    for _ in range(24):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, method="HEAD"), timeout=20) as r:
                if r.status == 200 and r.headers.get("Content-Type", "").startswith("image/"):
                    break
        except Exception:
            pass
        time.sleep(5)
time.sleep(10)
if os.environ.get("DRY_RUN"):
    print("[dry run] would post carousel" + (f" with collab {collab}" if collab else "") + ":\n  " + "\n  ".join(urls) + "\n\n" + cap)
    sys.exit(0)
for attempt in range(3):
    try:
        reply = ig.publish_carousel(urls, cap, source=f"carousel:{name}", collaborators=collab)
        break
    except RuntimeError as e:
        if "2207052" not in str(e) or attempt == 2:
            raise
        print(f"Instagram couldn't fetch the images yet, retrying in 30s ({e})")
        time.sleep(30)
done.write_text(reply + "\n")
