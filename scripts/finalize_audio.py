"""Normalize a rendered film's loudness for delivery, without re-encoding the picture.

Two-pass loudnorm (measure, then apply with the measured values, linear when possible) and a
true-peak limiter, then re-measure and report. Single-pass loudnorm on short films can overshoot
true peak by several dB after AAC encoding; this avoids that.

Usage: python finalize_audio.py in.mp4 out.mp4 [--lufs -16] [--tp -1.5]
  -16 LUFS suits social and web; use -14 for YouTube-only, -23 for broadcast.
"""
import argparse
import json
import re
import subprocess
import sys


def measure(path, flt="", lufs=-16.0, tp=-1.5):
    af = (flt + "," if flt else "") + f"loudnorm=I={lufs}:TP={tp}:LRA=11:print_format=json"
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", af, "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    m = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", err, re.S)
    if not m:
        sys.exit(f"could not measure loudness of {path} (does it have an audio track?)\n{err[-800:]}")
    return json.loads(m[-1])


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--lufs", type=float, default=-16.0)
    ap.add_argument("--tp", type=float, default=-1.5)
    a = ap.parse_args()

    m = measure(a.src, lufs=a.lufs, tp=a.tp)
    limit = 10 ** ((a.tp - 0.5) / 20)  # limiter ceiling a little under the true-peak target
    af = (f"loudnorm=I={a.lufs}:TP={a.tp}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,"
          f"alimiter=limit={limit:.3f}:level=false,aresample=48000")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.src, "-c:v", "copy", "-af", af,
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", a.dst], check=True)
    r = measure(a.dst, lufs=a.lufs, tp=a.tp)
    ok = abs(float(r["input_i"]) - a.lufs) <= 1.0 and float(r["input_tp"]) <= a.tp + 0.5
    print(f"before: {m['input_i']} LUFS, true peak {m['input_tp']} dBTP")
    print(f"after:  {r['input_i']} LUFS, true peak {r['input_tp']} dBTP  ({'OK' if ok else 'CHECK: off target'})")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
