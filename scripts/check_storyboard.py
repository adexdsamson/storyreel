"""Check a storyreel storyboard.json before building or rendering.

Rules (from real client films' QA, after marketing-video's timing rules, MIT):
  reading time   text fully visible >= max(1.6, chars/12 + 0.5) s,
                 visible = duration - ENTRY - EXIT (holds count as visible time)
  headline       <= 8 words per statement
  voice pace     <= 3.5 words/s over (duration - LEAD - TAIL); warn above 3.0
  hook           first scene shows text or voice and ends by 3.5 s
  end card       last scene >= 2 s
  total          within 10% of targetDuration
  app store      <= 30 s for template "app-store-preview"
  regions        text scenes carry a region when there are extra formats

Usage: python check_storyboard.py storyboard.json [--json report.json]
Exit code 1 if any error, 0 otherwise (warnings don't fail).
"""
import argparse
import json
import math
import sys
from pathlib import Path

ENTRY, EXIT = 0.55, 0.35          # time a statement spends arriving / leaving
LEAD, TAIL = 0.45, 0.15           # voice starts after LEAD, ends TAIL before the cut
MAX_WPS, WARN_WPS = 3.5, 3.0
MAX_WORDS = 8


def need(chars):
    return max(1.6, chars / 12 + 0.5)


def words(s):
    return len([w for w in s.replace("\n", " ").split() if w.strip()])


def scene_text(sc):
    """All statements a viewer must read in this scene (text + type-specific props)."""
    out = list(sc.get("text") or [])
    p = sc.get("props") or {}
    t = sc.get("type")
    if t == "stat":
        out += [x for x in [p.get("label")] if x]
    if t == "quote":
        out += [x for x in [p.get("quote")] if x]
    if t == "logo":
        out += [x for x in [p.get("tagline"), p.get("cta")] if x]
    return out


def check(sb):
    errors, warns, rows = [], [], []
    scenes = sb.get("scenes") or []
    if not scenes:
        return ["no scenes"], [], [], 0.0
    multi_format = len(sb.get("formats") or {}) > 1
    t = 0.0
    for i, sc in enumerate(scenes):
        sid = sc.get("id") or f"scene{i + 1}"
        d = float(sc.get("duration") or 0)
        if d <= 0:
            errors.append(f"{sid}: duration missing or zero")
            continue
        texts = scene_text(sc)
        chars = sum(len(x) for x in texts)
        visible = max(0.0, d - ENTRY - EXIT)
        req = need(chars) if chars else 0
        row = {"id": sid, "start": round(t, 2), "end": round(t + d, 2), "duration": d,
               "chars": chars, "visible": round(visible, 2), "needs": round(req, 2)}
        if chars and visible + 1e-6 < req:
            errors.append(f"{sid}: text needs {req:.1f}s visible, has {visible:.1f}s "
                          f"(scene {d:.1f}s). Shorten to <= {max(0, int((visible - 0.5) * 12))} chars "
                          f"or make the scene >= {math.ceil((req + ENTRY + EXIT) * 10) / 10:.1f}s")
        for s in texts:
            if words(s) > MAX_WORDS:
                errors.append(f'{sid}: "{s}" has {words(s)} words (max {MAX_WORDS}); split it or move it to voice')
        v = sc.get("voice")
        if v:
            win = d - LEAD - TAIL
            wps = words(v) / win if win > 0 else 99
            row["wps"] = round(wps, 2)
            if wps > MAX_WPS:
                errors.append(f"{sid}: voice {wps:.1f} words/s (max {MAX_WPS}); cut words or lengthen to "
                              f">= {math.ceil((words(v) / MAX_WPS + LEAD + TAIL) * 10) / 10:.1f}s")
            elif wps > WARN_WPS:
                warns.append(f"{sid}: voice {wps:.1f} words/s, brisk (relaxed is ~2.5)")
        elif sb.get("narrated") and sc.get("type") not in ("logo",):
            warns.append(f"{sid}: narrated film but this scene has no voice line")
        if multi_format and texts and not sc.get("region"):
            warns.append(f"{sid}: has text but no region; cutdown.py will keep the whole frame")
        if sc.get("assumed"):
            warns.append(f"{sid}: assumed {', '.join(sc['assumed'])}; needs the user's OK")
        if sc.get("type") == "stat" and not (sc.get("props") or {}).get("source") and not (sc.get("props") or {}).get("own"):
            warns.append(f"{sid}: stat without props.source; industry figures need a source on screen "
                         f'(set "own": true if it is the product\'s own real number)')
        rows.append(row)
        t += d

    first = scenes[0]
    if not (scene_text(first) or first.get("voice")):
        errors.append("hook: first scene has no text or voice")
    if float(first.get("duration") or 0) > 3.5:
        warns.append(f"hook: first scene runs {first.get('duration')}s; make sure the hook lands by 3 s")
    if float(scenes[-1].get("duration") or 0) < 2:
        errors.append("end card: last scene shorter than 2 s")
    target = sb.get("targetDuration")
    if target and abs(t - target) > 0.1 * target:
        warns.append(f"total {t:.1f}s vs target {target}s ({(t - target) / target:+.0%})")
    if sb.get("template") == "app-store-preview" and t > 30:
        errors.append(f"app store previews max 30 s; this is {t:.1f}s")
    return errors, warns, rows, t


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("storyboard")
    ap.add_argument("--json", help="write a machine-readable report here")
    a = ap.parse_args()
    sb = json.loads(Path(a.storyboard).read_text(encoding="utf-8"))
    errors, warns, rows, total = check(sb)
    fps = sb.get("fps", 30)
    print(f"{sb.get('title', '(untitled)')}  v{sb.get('version', 1)}  ·  {len(rows)} scenes  ·  "
          f"{total:.1f}s ({round(total * fps)} frames @ {fps}fps)\n")
    print(f"{'scene':<16}{'start':>7}{'end':>7}{'chars':>7}{'visible':>9}{'needs':>7}{'w/s':>6}")
    for r in rows:
        print(f"{r['id'][:15]:<16}{r['start']:>7.2f}{r['end']:>7.2f}{r['chars']:>7}{r['visible']:>9.2f}"
              f"{r['needs']:>7.2f}{r.get('wps', ''):>6}")
    print("\nScene changes (for qa_pops.py): " + ",".join(str(r["start"]) for r in rows[1:]))
    for e in errors:
        print(f"ERROR  {e}")
    for w in warns:
        print(f"warn   {w}")
    if not errors and not warns:
        print("All checks pass.")
    elif not errors:
        print(f"\nNo errors, {len(warns)} warning(s).")
    if a.json:
        Path(a.json).parent.mkdir(parents=True, exist_ok=True)
        Path(a.json).write_text(json.dumps({"total": round(total, 2), "scenes": rows, "errors": errors,
                                            "warnings": warns}, indent=2), encoding="utf-8")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
