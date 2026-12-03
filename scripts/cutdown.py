"""Cutdowns and social reframes (marketing-video deliverables: 15/30 s cuts, 1:1 and 4:5 crops).

Never centre-crops text off the edge: each segment names the REGION of the frame that holds its text/UI.
For each target size the tool takes the largest scale at which that region still fits, crops the
matching window around it (clamped to the frame), and where the window would run past the frame it
fills the rest with a blurred, darkened copy of the same frame. Segments are joined with 0.3 s
crossfades (picture and sound); the cut fades out at the end.

Usage: python cutdown.py <spec.json>
spec: {"master": "...mp4", "out_dir": "...", "name": "film-15s",
       "segments": [{"from": 0.0, "to": 4.0, "region": [x0, y0, x1, y1]}, ...],
       "sizes": {"16x9": [1920, 1080], "1x1": [1080, 1080], "4x5": [1080, 1350]},
       "disclaimer": {"text": "...", "box": [x, y, w, h], "pos": "right"|"center", "color": "white@0.34"},  (optional)
       "font": "C:/Windows/Fonts/segoeui.ttf"}  (optional; any local .ttf for the redrawn disclaimer)
A reframe can push the master's small on-screen disclaimer out of the crop. With "disclaimer" set, the
master's copy is removed (delogo over "box", so no half-cut letters remain) and the same line is redrawn
in the corner of every output at its native 16 px.
"""
import json
import subprocess
import sys
from pathlib import Path

XF = 0.3


def probe(v):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height",
                                   "-of", "json", v], capture_output=True, text=True).stdout)["streams"][0]
    return j["width"], j["height"]


def has_audio(v):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", v],
                         capture_output=True, text=True).stdout
    return bool(out.strip())


def even(x):
    return max(2, int(round(x / 2)) * 2)


def seg_graph(sw_, sh_, W, H, region, pre=""):
    x0, y0, x1, y1 = region or [0, 0, sw_, sh_]
    rw, rh = x1 - x0, y1 - y0
    s = min(W / rw, H / rh, 1.0)  # never upscale (keeps type sharp); small regions become a native crop
    cw, ch = min(W / s, sw_), min(H / s, sh_)
    cx = min(max((x0 + x1) / 2 - cw / 2, 0), sw_ - cw)
    cy = min(max((y0 + y1) / 2 - ch / 2, 0), sh_ - ch)
    fw, fh = even(cw * s), even(ch * s)
    if fw >= W - 2 and fh >= H - 2:  # the window fills the frame: plain crop + scale
        return f"[0:v]{pre}crop={even(cw)}:{even(ch)}:{int(cx)}:{int(cy)},scale={W}:{H},setsar=1,fps=30,format=yuv420p[v]"
    return (f"[0:v]{pre}split[a][b];[b]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=40:3,"
            f"eq=brightness=-0.12:saturation=0.85[bg];[a]crop={even(cw)}:{even(ch)}:{int(cx)}:{int(cy)},scale={fw}:{fh}[fg];"
            f"[bg][fg]overlay=({W}-{fw})/2:({H}-{fh})/2,setsar=1,fps=30,format=yuv420p[v]")


def main():
    spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    master, out_dir = spec["master"], Path(spec["out_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp = out_dir / "_tmp"
    tmp.mkdir(exist_ok=True)
    sw_, sh_ = probe(master)
    audio = has_audio(master)
    dc = spec.get("disclaimer")
    pre, draw = "", "null"
    if dc:
        x, y, w, h = dc["box"]
        pre = f"delogo=x={x}:y={y}:w={w}:h={h},"
        txt = dc["text"].replace(",", r"\,")
        pos = "x=w-tw-40:y=h-th-28" if dc.get("pos", "right") == "right" else "x=(w-tw)/2:y=h-th-22"
        font = spec.get("font", "C:/Windows/Fonts/segoeui.ttf").replace("\\", "/").replace(":", r"\:")
        draw = rf"drawtext=fontfile='{font}':text='{txt}':fontsize=16:fontcolor={dc.get('color', 'white@0.34')}:{pos}"
    results = []
    for tag, (W, H) in spec["sizes"].items():
        parts = []
        for i, sg in enumerate(spec["segments"]):
            p = tmp / f"{spec['name']}-{tag}-{i}.mp4"
            g = seg_graph(sw_, sh_, W, H, sg.get("region"), pre)
            # A silent master still gets an audio track, so crossfades and players behave the same.
            audio_in = [] if audio else ["-f", "lavfi", "-t", str(sg["to"] - sg["from"]), "-i", "anullsrc=r=48000:cl=stereo"]
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(sg["from"]), "-to", str(sg["to"]), "-i", master, *audio_in,
                            "-filter_complex", g, "-map", "[v]", "-map", "0:a" if audio else "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(p)], check=True)
            parts.append((p, sg["to"] - sg["from"]))
        out = out_dir / f"{spec['name']}-{tag}.mp4"
        args = ["ffmpeg", "-y", "-v", "error"]
        for p, _ in parts:
            args += ["-i", str(p)]
        if len(parts) == 1:
            total = parts[0][1]
            fc = f"[0:v]{draw}[v];[0:a]afade=t=out:st={total - 0.8}:d=0.8[a]"
        else:
            fc, v, a, off = "", "[0:v]", "[0:a]", 0.0
            for i in range(1, len(parts)):
                off += parts[i - 1][1] - XF
                fc += f"{v}[{i}:v]xfade=transition=fade:duration={XF}:offset={off:.3f}[v{i}];{a}[{i}:a]acrossfade=d={XF}[a{i}];"
                v, a = f"[v{i}]", f"[a{i}]"
            total = sum(d for _, d in parts) - XF * (len(parts) - 1)
            fc += f"{v}{draw}[v];{a}afade=t=out:st={total - 0.8:.3f}:d=0.8[a]"
        subprocess.run(args + ["-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                               "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)], check=True)
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)],
                                 capture_output=True, text=True).stdout)
        results.append((out.name, W, H, round(d, 2), out.stat().st_size))
    for p in tmp.glob("*.mp4"):
        p.unlink()
    tmp.rmdir()
    for r in results:
        print(f"{r[0]}  {r[1]}x{r[2]}  {r[3]} s  {r[4] / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
