"""Single-frame pop / flash check, after marketing-video's qa/frames.py (MIT):
a frame-difference spike >= 3x its 8 neighbours' median (and > 6 grey levels) that is not at a scene change.
Usage: python qa_pops.py <video.mp4> [cut_seconds,comma,separated]
Standard library only (frames are downscaled 6x to grey, so plain Python is fast enough)."""
import json
import subprocess
import statistics
import sys


def probe(v):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,r_frame_rate",
                                   "-of", "json", v], capture_output=True, text=True).stdout)["streams"][0]
    n, d = j["r_frame_rate"].split("/")
    return j["width"], j["height"], float(n) / float(d)


def pops(v, cuts):
    w, h, fps = probe(v)
    W, H = w // 6 // 2 * 2, h // 6 // 2 * 2
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = W * H
    fr = [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)]
    d = [sum(abs(a - b) for a, b in zip(fr[i], fr[i + 1])) / n for i in range(len(fr) - 1)]
    cutf = [round(c * fps) for c in cuts]
    bad = []
    for i in range(4, len(d) - 4):
        nb = d[i - 4:i] + d[i + 1:i + 5]
        if d[i] > 6 and d[i] > 3 * max(statistics.median(nb), 0.5) and not any(-2 <= i + 1 - c <= round(0.45 * fps) for c in cutf):
            bad.append({"t": round((i + 1) / fps, 2), "diff": round(float(d[i]), 1), "neighbours": round(float(statistics.median(nb)), 1)})
    # frame 0 is the baked poster: a pop between frame 0 and 1 is expected, never flagged here (i starts at 4)
    print(json.dumps({"video": v, "frames": int(len(fr)), "pops": bad}))


if __name__ == "__main__":
    pops(sys.argv[1], [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 and sys.argv[2] else [])
