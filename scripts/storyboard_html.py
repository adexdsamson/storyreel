"""Render storyboard.json as a self-contained visual board (storyboard.html).

Usage: python storyboard_html.py storyboard.json [--stills DIR] [--out PATH]
  --stills DIR  embed DIR/<scene-id>.png (or .jpg) as the frame instead of a mock
The page loads nothing from the network: stills are embedded as data URIs.
"""
import argparse
import base64
import html
import json
import sys
from pathlib import Path

PALETTE = ["#6C8EBF", "#D9AE55", "#7FB77E", "#C77DBA", "#E07A5F", "#5FB0C9", "#B5A642", "#9C89B8"]


def esc(s):
    return html.escape(str(s or ""), quote=True)


def mark(text, highlights, accent):
    out = esc(text)
    for h in highlights or []:
        if h:
            out = out.replace(esc(h), f'<b style="color:{accent}">{esc(h)}</b>')
    return out


def still_uri(stills, sid):
    if not stills:
        return None
    for ext, mime in ((".png", "image/png"), (".jpg", "image/jpeg"), (".jpeg", "image/jpeg")):
        p = Path(stills) / f"{sid}{ext}"
        if p.exists():
            return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()
    return None


def frame_mock(sc, brand, w, h):
    """A rough frame in the brand look: what's on screen, not how it moves."""
    b = brand
    p = sc.get("props") or {}
    t = sc.get("type", "title")
    hl = sc.get("highlight")
    lines = "".join(f'<div class="hl">{mark(x, hl, b["accent"])}</div>' for x in (sc.get("text") or []))
    if t == "ui":
        kind = p.get("frame", "browser")
        screen = esc(p.get("screen", "Screen"))
        ui = (f'<div class="ui {kind}"><div class="chrome"></div><div class="uibody">'
              f'<div class="bar"></div><div class="bar s"></div><div class="tiles"><i></i><i></i><i></i></div>'
              f'<span class="uilabel">{screen}</span></div></div>')
        callout = f'<div class="callout">{esc(p["callout"].get("label", ""))}</div>' if p.get("callout") else ""
        cursor = '<div class="cursor"></div>' if p.get("cursor") else ""
        inner = f'<div class="top">{lines}</div>{ui}{callout}{cursor}'
    elif t == "stat":
        inner = (f'<div class="center"><div class="stat" style="color:{b["accent"]}">{esc(p.get("prefix", ""))}'
                 f'{esc(p.get("value", "0"))}{esc(p.get("suffix", ""))}</div><div class="sub">{esc(p.get("label", ""))}</div>'
                 f'{"<div class=src>Source: " + esc(p["source"]) + "</div>" if p.get("source") else ""}{lines}</div>')
    elif t == "quote":
        inner = (f'<div class="center"><div class="quote">“{esc(p.get("quote", ""))}”</div>'
                 f'<div class="sub">{esc(p.get("by", ""))}{", " + esc(p.get("role")) if p.get("role") else ""}</div></div>')
    elif t == "logo":
        inner = (f'<div class="center"><div class="logo">{esc(p.get("name") or b.get("name") or "LOGO")}</div>'
                 f'<div class="sub">{esc(p.get("tagline", ""))}</div>'
                 f'{"<div class=cta style=border-color:" + b["accent"] + ">" + esc(p["cta"]) + "</div>" if p.get("cta") else ""}'
                 f'{lines}</div>')
    else:
        inner = f'<div class="center">{lines or "<div class=sub>(no text)</div>"}</div>'
    return (f'<div class="frame" style="aspect-ratio:{w}/{h};background:linear-gradient(160deg,{b["bg"]},{b.get("bg2", b["bg"])});'
            f'color:{b["fg"]};font-family:{esc(b.get("font", "Inter"))},system-ui,sans-serif">{inner}</div>')


def build(sb, stills=None):
    brand = {"bg": "#0B0F17", "bg2": "#141B29", "fg": "#FFFFFF", "muted": "#9AA7B8", "accent": "#D9AE55", "font": "Inter"}
    brand.update(sb.get("brand") or {})
    formats = sb.get("formats") or {"16x9": [1920, 1080]}
    master_tag, (W, H) = next(iter(formats.items()))
    scenes = sb.get("scenes") or []
    total = sum(float(s.get("duration") or 0) for s in scenes) or 1

    bar, cards, t = [], [], 0.0
    for i, sc in enumerate(scenes):
        sid = sc.get("id") or f"scene{i + 1}"
        d = float(sc.get("duration") or 0)
        col = PALETTE[i % len(PALETTE)]
        bar.append(f'<a href="#{esc(sid)}" class="seg" style="flex:{d};background:{col}" title="{esc(sc.get("beat") or sid)} · {d:.1f}s">'
                   f'<span>{i + 1}</span></a>')
        uri = still_uri(stills, sid)
        frame = (f'<div class="frame still" style="aspect-ratio:{W}/{H}"><img src="{uri}" alt="{esc(sid)}"></div>'
                 if uri else frame_mock(sc, brand, W, H))
        assumed = sc.get("assumed") or []
        tag = lambda f: ' <em class="assumed">assumed</em>' if f in assumed else ""
        sfx = ", ".join(f'{esc(Path(x.get("src", "")).stem)} @{x.get("at", 0)}s' for x in (sc.get("sfx") or []))
        rows = []
        if sc.get("text"):
            rows.append(f'<dt>On screen{tag("text")}</dt><dd>{" / ".join(mark(x, sc.get("highlight"), "#B8862B") for x in sc["text"])}</dd>')
        if sc.get("voice"):
            say = f'<div class="say">says: “{esc(sc["say"])}”</div>' if sc.get("say") else ""
            rows.append(f'<dt>Voice{tag("voice")}</dt><dd class="vo">“{esc(sc["voice"])}”{say}</dd>')
        if sc.get("picture"):
            rows.append(f'<dt>Picture{tag("picture")}</dt><dd>{esc(sc["picture"])}</dd>')
        if sc.get("motion"):
            rows.append(f'<dt>Motion{tag("motion")}</dt><dd>{esc(sc["motion"])}</dd>')
        if sfx or sc.get("sound"):
            rows.append(f'<dt>Sound{tag("sfx")}</dt><dd>{esc(sc.get("sound", ""))}{" · " if sc.get("sound") and sfx else ""}{sfx}</dd>')
        note = f'<p class="note">{esc(sc["note"])}</p>' if sc.get("note") else ""
        cards.append(
            f'<article class="card" id="{esc(sid)}"><div class="meta"><span class="dot" style="background:{col}"></span>'
            f'<b>{i + 1}. {esc(sc.get("beat") or sid)}</b><span class="time">{t:.1f}–{t + d:.1f}s · {d:.1f}s</span>'
            f'<span class="type">{esc(sc.get("type", "title"))}</span></div>{frame}<dl>{"".join(rows)}</dl>{note}</article>')
        t += d

    fmt = " · ".join(f"{k} {v[0]}×{v[1]}" for k, v in formats.items())
    music = sb.get("music") or {}
    voice = sb.get("voice") or {}
    disc = sb.get("disclaimer")
    head = [f'<b>Template</b> {esc(sb.get("template", "custom"))}', f'<b>Length</b> {total:.1f}s'
            + (f' (target {sb["targetDuration"]}s)' if sb.get("targetDuration") else ""),
            f'<b>Formats</b> {esc(fmt)}', f'<b>Narrated</b> {"yes · " + esc(voice.get("voice", "")) if sb.get("narrated") else "no"}']
    look = sb.get("look") or {}
    if look.get("name"):
        head.append(f'<b>Look</b> {esc(look["name"])}')
    if look.get("avoid"):
        head.append(f'<b>Avoid</b> {esc(", ".join(look["avoid"]))}')
    if music.get("credit") or music.get("src"):
        head.append(f'<b>Music</b> {esc(music.get("credit") or Path(music["src"]).name)}')
    if disc:
        head.append(f'<b>Disclaimer</b> “{esc(disc)}”')
    n_assumed = sum(1 for s in scenes if s.get("assumed"))
    assumed_banner = (f'<p class="banner">{n_assumed} scene(s) contain assumptions, marked '
                      f'<em class="assumed">assumed</em>. They need your OK.</p>' if n_assumed else "")
    change = f'<p class="change">v{esc(sb.get("version", 1))}: {esc(sb.get("changeNote"))}</p>' if sb.get("changeNote") else ""
    cols = 3 if W >= H else 4

    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Storyboard · {esc(sb.get("title", "Untitled"))}</title><style>
:root{{--ink:#1B1F27;--mut:#5E6775;--line:#E3E6EB;--bg:#F6F7F9;--card:#fff}}
@media (prefers-color-scheme:dark){{:root{{--ink:#E8EBF0;--mut:#9AA3B1;--line:#2A303B;--bg:#12151B;--card:#1A1E26}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1360px;margin:0 auto;padding:32px 24px 64px}}
h1{{font-size:26px;margin:0 0 4px;letter-spacing:-.01em}}.msg{{font-size:18px;color:var(--mut);margin:0 0 14px}}
.headline{{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;color:var(--mut);margin-bottom:18px}}.headline b{{color:var(--ink);font-weight:600;margin-right:4px}}
.change{{font-size:13px;margin:0 0 10px;color:var(--mut)}}
.banner{{background:#FFF4DB;color:#6B4E00;border:1px solid #F0D58C;border-radius:8px;padding:8px 12px;font-size:13px}}
@media (prefers-color-scheme:dark){{.banner{{background:#3A2F12;color:#F3D88B;border-color:#5C4A1B}}}}
.timeline{{display:flex;height:34px;border-radius:8px;overflow:hidden;margin:8px 0 6px;gap:2px}}
.seg{{display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:600;text-decoration:none;min-width:14px}}
.ticks{{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-bottom:26px}}
.grid{{display:grid;grid-template-columns:repeat({cols},minmax(0,1fr));gap:18px}}
@media (max-width:1000px){{.grid{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}@media (max-width:640px){{.grid{{grid-template-columns:1fr}}}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px}}
.meta{{display:flex;align-items:center;gap:8px;font-size:13px}}.dot{{width:10px;height:10px;border-radius:50%}}
.time{{color:var(--mut);margin-left:auto;font-variant-numeric:tabular-nums}}.type{{font-size:11px;border:1px solid var(--line);border-radius:99px;padding:0 7px;color:var(--mut)}}
.frame{{position:relative;width:100%;border-radius:8px;overflow:hidden;container-type:inline-size;display:flex;flex-direction:column}}
.frame.still img{{width:100%;height:100%;object-fit:cover;display:block}}
.center{{margin:auto;text-align:center;padding:6%}}.top{{padding:5% 6% 0;text-align:center}}
.hl{{font-weight:800;font-size:6.2cqw;line-height:1.12;letter-spacing:-.025em}}
.sub{{font-size:3.4cqw;opacity:.72;margin-top:2%}}.src{{font-size:2.2cqw;opacity:.5;margin-top:2%}}
.stat{{font-weight:800;font-size:15cqw;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}}
.quote{{font-size:5cqw;font-style:italic;line-height:1.25}}.logo{{font-weight:800;font-size:9cqw;letter-spacing:-.02em}}
.cta{{display:inline-block;margin-top:4%;border:.4cqw solid;border-radius:99px;padding:1% 4%;font-size:3cqw}}
.ui{{margin:4% auto 0;width:78%;flex:1;max-height:72%;background:#fff;border-radius:1.4cqw 1.4cqw 0 0;box-shadow:0 2cqw 6cqw rgba(0,0,0,.35);overflow:hidden;position:relative;color:#1b1f27}}
.ui.phone{{width:34%;border-radius:4cqw 4cqw 0 0}}.ui.none{{box-shadow:none}}
.chrome{{height:6%;min-height:6px;background:#E9ECF1}}.uibody{{padding:4%}}
.bar{{height:2.2cqw;background:#D9DEE6;border-radius:1cqw;width:60%;margin-bottom:3%}}.bar.s{{width:35%}}
.tiles i{{display:block}}.tiles{{display:grid;grid-template-columns:repeat(3,1fr);gap:3%}}.tiles i{{height:10cqw;background:#EEF1F5;border-radius:1cqw}}
.uilabel{{position:absolute;bottom:6%;left:50%;transform:translateX(-50%);font-size:2.6cqw;color:#5E6775;background:#fff;padding:0 2%}}
.callout{{position:absolute;right:8%;top:38%;font-size:2.6cqw;font-weight:600;padding:.6% 2%;border:.35cqw solid currentColor;border-radius:99px;color:{brand["accent"]}}}
.cursor{{position:absolute;left:55%;top:58%;width:0;height:0;border-left:1.6cqw solid #fff;border-top:1.2cqw solid transparent;border-bottom:1.2cqw solid transparent;transform:rotate(-30deg);filter:drop-shadow(0 .3cqw .4cqw rgba(0,0,0,.5))}}
dl{{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:13px}}dt{{color:var(--mut);white-space:nowrap}}dd{{margin:0}}
.vo{{font-style:italic}}.say{{font-style:normal;font-size:12px;color:var(--mut)}}
.assumed{{font-style:normal;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;background:#FFE7A8;color:#6B4E00;border-radius:4px;padding:0 4px}}
.note{{font-size:12px;color:var(--mut);margin:0;border-top:1px dashed var(--line);padding-top:6px}}
footer{{margin-top:30px;font-size:12px;color:var(--mut)}}
</style></head><body><main>
<h1>{esc(sb.get("title", "Untitled storyboard"))}</h1>
<p class="msg">{esc(sb.get("message", ""))}</p>
{change}<div class="headline">{"".join(f"<span>{x}</span>" for x in head)}</div>{assumed_banner}
<div class="timeline">{"".join(bar)}</div>
<div class="ticks"><span>0s</span><span>{total / 4:.1f}s</span><span>{total / 2:.1f}s</span><span>{3 * total / 4:.1f}s</span><span>{total:.1f}s</span></div>
<section class="grid">{"".join(cards)}</section>
<footer>Master {esc(master_tag)} {W}×{H} @ {sb.get("fps", 30)} fps · {len(scenes)} scenes · frames are {"stills from the build" if stills else "rough mocks of what is on screen, not final design"}.</footer>
</main></body></html>"""


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("storyboard")
    ap.add_argument("--stills")
    ap.add_argument("--out")
    a = ap.parse_args()
    src = Path(a.storyboard)
    sb = json.loads(src.read_text(encoding="utf-8"))
    out = Path(a.out) if a.out else src.with_suffix(".html")
    out.write_text(build(sb, a.stills), encoding="utf-8")
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
