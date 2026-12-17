"""Giveaway entrants from one of our posts' comments.
python entries.py <media_id> [deadline_utc]  ->  writes state/entries_<media_id>.json and prints a summary.
An entry = a top-level comment, posted before the deadline, that @mentions at least 2 other accounts
(not us or our partner). One entry per person (duplicates collapse to their first qualifying comment)."""
import json, os, pathlib, re, sys
import graph

ROOT = pathlib.Path(__file__).resolve().parent.parent
mid = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get("PAYLOAD", "")).strip()
deadline = sys.argv[2] if len(sys.argv) > 2 else "2026-12-14T04:59:59+0000"  # Dec 13 11:59:59 PM ET
if mid.startswith("search:"):  # find a post id: "search:<word in caption>"
    word = mid.split(":", 1)[1].lower()
    allm, after = [], None
    for _ in range(10):
        kw = dict(fields="id,caption,timestamp,permalink,comments_count", limit=100)
        if after:
            kw["after"] = after
        r = graph.call("GET", f"{graph.ig_id()}/media", **kw)
        allm += r.get("data", [])
        after = (r.get("paging") or {}).get("cursors", {}).get("after") if (r.get("paging") or {}).get("next") else None
        if not after:
            break
    print(f"searched {len(allm)} posts")
    for m in allm:
        if word in (m.get("caption") or "").lower():
            print(f"MATCH {m['id']} {m['timestamp'][:10]} comments={m.get('comments_count')} {m.get('permalink')} :: {(m.get('caption') or '')[:80]!r}")
    sys.exit(0)
# payload can be "media_id|deadline|min_tags|partner" (defaults: X-SENSE giveaway rules)
parts = mid.split("|")
mid = parts[0]
MIN_TAGS = int(parts[2]) if len(parts) > 2 and parts[2] else 2
PARTNER = parts[3].lstrip("@").lower() if len(parts) > 3 and parts[3] else "xsense.global"
if len(parts) > 1 and parts[1]:
    deadline = parts[1]
me = json.loads((ROOT / "state" / "ig_account.json").read_text())["username"].lower()
HOSTS = {me, PARTNER}
TAG = re.compile(r"@([A-Za-z0-9._]+)")

comments, after = [], None
while True:
    params = dict(fields="id,text,username,timestamp", limit=50)
    if after:
        params["after"] = after
    r = graph.call("GET", f"{mid}/comments", **params)
    comments += r.get("data", [])
    after = (r.get("paging") or {}).get("cursors", {}).get("after") if (r.get("paging") or {}).get("next") else None
    if not after:
        break

# replies under other comments count too (people often tag friends in a reply)
for c in list(comments):
    try:
        rr = graph.call("GET", f"{c['id']}/replies", fields="id,text,username,timestamp", limit=50).get("data", [])
        comments += rr
    except Exception as e:
        print(f"replies skipped for {c['id']}: {str(e)[:80]}")
try:
    info = graph.call("GET", mid, fields="comments_count")
    print(f"Instagram says the post has {info.get('comments_count')} comments (including replies)")
except Exception as e:
    print(f"comments_count unavailable: {str(e)[:80]}")


def ts(t): return t.replace("Z", "+0000")
entrants, why_not = {}, {"late": 0, "under 2 tags": 0, "host": 0}
tagged = {}  # a person's tags add up across all their comments (one friend per comment counts too)
for c in sorted(comments, key=lambda c: c["timestamp"]):
    u = (c.get("username") or "").lower()
    if u in HOSTS:
        why_not["host"] += 1; continue
    if ts(c["timestamp"]) > deadline:
        why_not["late"] += 1; continue
    t = tagged.setdefault(u, {"user": c["username"], "tags": set(), "comments": [], "time": c["timestamp"]})
    t["tags"] |= {x.lower().rstrip(".") for x in TAG.findall(c.get("text") or "")} - HOSTS - {u}
    t["comments"].append(c.get("text") or "")
for u, t in tagged.items():
    if len(t["tags"]) >= MIN_TAGS:
        entrants[u] = {"user": t["user"], "tags": sorted(t["tags"]), "comment": " | ".join(t["comments"]), "time": t["time"]}
    else:
        why_not["under 2 tags"] += 1
        print(f"not eligible: @{t['user']} tagged {len(t['tags'])}: {' | '.join(t['comments'])[:120]}")
out = {"media_id": mid, "deadline": deadline, "total_comments": len(comments),
       "eligible": len(entrants), "excluded": why_not, "entrants": list(entrants.values())}
(ROOT / "state" / f"entries_{mid}.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
print(f"{len(comments)} comments, {len(entrants)} eligible entrants; excluded: {why_not}")
print("ENTRANTS: " + ", ".join("@" + e["user"] for e in entrants.values()))
