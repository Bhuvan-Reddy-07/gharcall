"""Read-only live tracker for the Sarvam Year-End Hackathon public leaderboard.

Fetches https://www.sarvam.ai/year-end-hackathon/api/board and appends a crisp
competitive snapshot to docs/COMPETITIVE_LOG.md. Does not submit any form or
store unmasked personal data.
"""

from __future__ import annotations

import collections
import datetime
import json
import pathlib
import urllib.request

BOARD_URL = "https://www.sarvam.ai/year-end-hackathon/api/board"
TARGET_NAME = "Hima Chandana Bhoomireddy"
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
ROOT = pathlib.Path(__file__).resolve().parent.parent
LOG_PATH = ROOT / "docs" / "COMPETITIVE_LOG.md"
SNAP_PATH = ROOT / "docs" / ".last_board_snapshot.json"


def fetch_board() -> dict:
    req = urllib.request.Request(
        BOARD_URL,
        headers={"User-Agent": "GharCall-Hackathon-Tracker/1.0"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw = resp.read().decode("utf-8-sig", errors="replace")
    return json.loads(raw)


def main() -> None:
    data = fetch_board()
    rows = data.get("rows", [])
    total_reg = len(rows)
    active = [r for r in rows if (r.get("total") or 0) > 0 or r.get("stage") != "none"]
    stages = collections.Counter(r.get("stage") or "none" for r in rows)
    prod_counts: collections.Counter[str] = collections.Counter()
    for r in rows:
        for p in r.get("products") or []:
            prod_counts[p] += 1

    sorted_rows = sorted(
        active,
        key=lambda r: (
            -(r.get("total") or 0),
            -(r.get("st") or 0),
            -(r.get("days") or 0),
            -(r.get("posts") or 0),
        ),
    )
    top10 = sorted_rows[:10]
    me = next(
        (r for r in rows if (r.get("name") or "").strip().lower() == TARGET_NAME.lower()),
        None,
    )

    now_ist = datetime.datetime.now(IST).strftime("%Y-%m-%d %H:%M IST")
    prev = {}
    if SNAP_PATH.exists():
        try:
            prev = json.loads(SNAP_PATH.read_text(encoding="utf-8"))
        except Exception:
            prev = {}

    delta_reg = total_reg - int(prev.get("total_reg", total_reg))
    delta_active = len(active) - int(prev.get("active_count", len(active)))

    lines = [
        f"## Snapshot — {now_ist}",
        f"- **Registered builders:** `{total_reg}` ({delta_reg:+d} since last scan)",
        f"- **Active scorers (>0 pts or started):** `{len(active)}` ({delta_active:+d} since last scan)",
        f"- **Stages:** `none={stages['none']}`, `started={stages['started']}`, `building={stages['building']}`, `shipped={stages['shipped']}`",
    ]
    if me:
        lines.append(
            f"- **Your entry ({TARGET_NAME}):** rank=`{me.get('rank')}`, stage=`{me.get('stage')}`, "
            f"total=`{me.get('total')} pts` (`prods={me.get('prods')}`, `pts={me.get('pts')}`, "
            f"`days={me.get('days')}`, `cp={me.get('cp')}`, `xp={me.get('xp')}`, `qp={me.get('qp')}`), "
            f"products=`{me.get('products')}`, posts=`{me.get('posts')}`"
        )
    else:
        lines.append(f"- **Your entry ({TARGET_NAME}):** not found on board")

    if prod_counts:
        top_prods = ", ".join(f"{k}: {v}" for k, v in prod_counts.most_common())
        lines.append(f"- **Product adoption:** {top_prods}")
    else:
        lines.append("- **Product adoption:** none logged yet across the field")

    if top10:
        lines.append("- **Top active builders:**")
        for r in top10:
            lines.append(
                f"  - `#{r.get('rank')}` **{r.get('name')}** — `{r.get('total')} pts` "
                f"(stage=`{r.get('stage')}`, prods=`{len(r.get('products') or [])}`, "
                f"days=`{r.get('days')}`, posts=`{r.get('posts')}`)"
            )
    else:
        lines.append("- **Top active builders:** nobody has approved points yet — huge first-mover window!")

    entry = "\n".join(lines) + "\n\n"
    if not LOG_PATH.exists():
        header = "# Competitive Leaderboard Log — Sarvam Year-End Hackathon\n\n"
        LOG_PATH.write_text(header + entry, encoding="utf-8")
    else:
        with LOG_PATH.open("a", encoding="utf-8") as f:
            f.write(entry)

    SNAP_PATH.write_text(
        json.dumps(
            {
                "checked_at": now_ist,
                "total_reg": total_reg,
                "active_count": len(active),
                "top_score": top10[0].get("total") if top10 else 0,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    print(entry)


if __name__ == "__main__":
    main()
