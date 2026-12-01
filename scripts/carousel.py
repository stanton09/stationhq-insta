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
if os.environ.get("DRY_RUN"):
    print("[dry run] would post carousel" + (f" with collab {collab}" if collab else "") + ":\n  " + "\n  ".join(urls) + "\n\n" + cap)
    sys.exit(0)
reply = ig.publish_carousel(urls, cap, source=f"carousel:{name}", collaborators=collab)
done.write_text(reply + "\n")
