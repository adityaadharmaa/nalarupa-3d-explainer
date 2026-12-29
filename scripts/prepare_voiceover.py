#!/usr/bin/env python3
"""
prepare_voiceover.py — Nalarupa Lab Audio & Subtitle Pipeline (V2.3.0)
Mengonversi rekaman voiceover Google AI Studio ke 48000 Hz PCM (mono bersih),
mendeteksi atau menyisipkan jeda hening room-tone tepat 0,80 detik di titik balik
(anti-jeda ganda), dan menyusun src/words.json berformat @remotion/captions.
"""

import argparse
import json
import os
import re
import subprocess
import wave
import numpy as np


TARGET_SR = 48000


def parse_srt_time(ts: str) -> int:
    """Konversi timestamp SRT (HH:MM:SS,mmm) menjadi milidetik."""
    h, m, rest = ts.strip().split(":")
    s, ms = rest.split(",")
    return ((int(h) * 3600 + int(m) * 60 + int(s)) * 1000) + int(ms)


def load_srt_words(srt_path: str) -> list[dict]:
    """Memecah blok SRT menjadi daftar kata individual dengan timestamp proporsional."""
    with open(srt_path, "r", encoding="utf-8-sig") as f:
        raw = f.read().strip()

    blocks = re.split(r"\n\s*\n", raw)
    captions = []

    for block in blocks:
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if len(lines) < 3:
            continue
        time_match = re.match(r"(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})", lines[1])
        if not time_match:
            continue

        start_ms = parse_srt_time(time_match.group(1))
        end_ms = parse_srt_time(time_match.group(2))
        text = " ".join(lines[2:])
        words = text.split()
        if not words:
            continue

        total_chars = sum(len(w) for w in words) or 1
        span_ms = max(end_ms - start_ms, len(words) * 60)
        cursor_ms = float(start_ms)

        for idx, word in enumerate(words):
            weight = len(word) / total_chars
            w_dur = span_ms * weight
            w_start = int(round(cursor_ms))
            w_end = int(round(cursor_ms + w_dur))
            prefix = " " if captions else ""
            captions.append({
                "text": prefix + word,
                "startMs": w_start,
                "endMs": max(w_end, w_start + 40),
                "timestampMs": w_start,
                "confidence": 1.0,
            })
            cursor_ms += w_dur

    return captions


def convert_to_48k_mono(input_wav: str, temp_wav: str) -> None:
    cmd = [
        "ffmpeg", "-y", "-i", input_wav,
        "-ar", str(TARGET_SR),
        "-ac", "1",
        "-c:a", "pcm_s16le",
        temp_wav,
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def read_wav_int16(path: str) -> np.ndarray:
    with wave.open(path, "rb") as wf:
        frames = wf.readframes(wf.getnframes())
        return np.frombuffer(frames, dtype=np.int16)


def write_wav_int16(path: str, samples: np.ndarray) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(TARGET_SR)
        wf.writeframes(samples.astype(np.int16).tobytes())


def detect_existing_pause(captions: list[dict], pivot_sec: float) -> tuple[bool, int]:
    """Mengecek apakah SRT/audio sudah memiliki jeda hening alami >= 600 ms di sekitar titik balik."""
    pivot_ms = int(pivot_sec * 1000)
    for i in range(1, len(captions)):
        gap = captions[i]["startMs"] - captions[i - 1]["endMs"]
        if abs(captions[i]["startMs"] - pivot_ms) <= 2500 and gap >= 600:
            return True, i
    return False, -1


def main():
    parser = argparse.ArgumentParser(description="Prepare 48 kHz VO & words.json for Nalarupa Lab")
    parser.add_argument("--wav", required=True, help="Path ke file voiceover.wav mentah")
    parser.add_argument("--srt", required=True, help="Path ke file transkrip .srt")
    parser.add_argument("--pivot-sec", type=float, default=0.0, help="Detik titik balik bila perlu sisip jeda")
    parser.add_argument("--pause-sec", type=float, default=0.80, help="Durasi jeda room-tone (default 0.80s)")
    parser.add_argument("--out-wav", default="public/voiceover.wav", help="Output WAV 48 kHz")
    parser.add_argument("--out-json", default="src/words.json", help="Output words.json")
    args = parser.parse_args()

    temp_wav = "vo_48k_raw_tmp.wav"
    convert_to_48k_mono(args.wav, temp_wav)
    samples = read_wav_int16(temp_wav)
    if os.path.exists(temp_wav):
        os.remove(temp_wav)
    captions = load_srt_words(args.srt)

    has_natural_pause, _ = (False, -1)
    if args.pivot_sec > 0:
        has_natural_pause, _ = detect_existing_pause(captions, args.pivot_sec)

    if args.pivot_sec > 0 and not has_natural_pause:
        split_sample = min(int(round(args.pivot_sec * TARGET_SR)), len(samples))
        pause_samples = int(round(args.pause_sec * TARGET_SR))
        rng = np.random.default_rng(42)
        room_tone = rng.normal(0.0, 4.0, size=pause_samples).astype(np.int16)
        samples = np.concatenate([samples[:split_sample], room_tone, samples[split_sample:]])

        shift_ms = int(round(args.pause_sec * 1000))
        pivot_ms = int(round(args.pivot_sec * 1000))
        for cap in captions:
            if cap["startMs"] >= pivot_ms:
                cap["startMs"] += shift_ms
                cap["endMs"] += shift_ms
                cap["timestampMs"] += shift_ms
        print(f"[INFO] Menyisipkan jeda room-tone {args.pause_sec:.2f}s pada {args.pivot_sec:.2f}s.")
    else:
        print("[INFO] Jeda hening alami terdeteksi / mode tanpa sisipan; mempertahankan timing asli (anti-jeda ganda).")

    write_wav_int16(args.out_wav, samples)
    os.makedirs(os.path.dirname(args.out_json), exist_ok=True)
    with open(args.out_json, "w", encoding="utf-8") as f:
        json.dump(captions, f, ensure_ascii=False, indent=2)

    total_sec = len(samples) / TARGET_SR
    print(f"[OK] {args.out_wav}: {TARGET_SR} Hz, durasi {total_sec:.3f}s ({int(np.ceil(total_sec * 60))} frames @ 60fps)")
    print(f"[OK] {args.out_json}: {len(captions)} kata tersinkronisasi.")


if __name__ == "__main__":
    main()
