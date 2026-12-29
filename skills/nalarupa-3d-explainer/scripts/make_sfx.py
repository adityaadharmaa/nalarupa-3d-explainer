#!/usr/bin/env python3
"""
make_sfx.py — Nalarupa Lab Procedural SFX Generator (V2.3.0)
Menghasilkan public/sfx.wav pada 48000 Hz PCM dengan puncak -13 dB di bawah VO
dan keheningan mutlak (0.0) selama rentang jeda titik balik.
"""

import os
import wave
import numpy as np


TARGET_SR = 48000


def synth_click(sr: int, duration: float = 0.045, freq: float = 1900.0) -> np.ndarray:
    t = np.linspace(0, duration, int(sr * duration), endpoint=False)
    env = np.exp(-t * 95.0)
    sig = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * (freq * 2.3) * t)
    return sig * env


def synth_whoosh(sr: int, duration: float = 0.45, f0: float = 160.0, f1: float = 620.0) -> np.ndarray:
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(108)
    noise = rng.normal(0.0, 1.0, n)
    env = np.sin(np.pi * (t / duration)) ** 1.6
    phase = 2 * np.pi * (f0 * t + 0.5 * (f1 - f0) * (t ** 2) / duration)
    carrier = 0.35 * np.sin(phase) + 0.65 * np.convolve(noise, np.ones(18) / 18.0, mode="same")
    return carrier * env


def synth_hum(sr: int, duration: float = 1.5, base_freq: float = 100.0) -> np.ndarray:
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    fade = np.minimum(1.0, np.minimum(t / 0.15, (duration - t) / 0.15))
    sig = (
        0.6 * np.sin(2 * np.pi * base_freq * t)
        + 0.25 * np.sin(2 * np.pi * (base_freq * 2.0) * t)
        + 0.15 * np.sin(2 * np.pi * (base_freq * 3.0) * t)
    )
    return sig * fade * 0.45


def build_sfx_track(
    total_sec: float,
    cues: list[dict],
    silence_window: tuple[float, float] | None = None,
    target_peak: float = 0.18,
    out_path: str = "public/sfx.wav",
) -> None:
    """
    cues: list of {"type": "click"|"whoosh"|"hum", "start": float, "duration": float, "gain": float}
    silence_window: (start_sec, end_sec) untuk jeda hening titik balik (wajib 0 dB)
    target_peak: ~0.18 (-14.8 dBFS) menjaga puncak SFX -14 s.d. -12 dB di bawah VO
    """
    total_samples = int(np.ceil(total_sec * TARGET_SR))
    mix = np.zeros(total_samples, dtype=np.float64)

    for cue in cues:
        start_idx = int(round(cue["start"] * TARGET_SR))
        dur = cue.get("duration", 0.3)
        gain = cue.get("gain", 1.0)
        kind = cue["type"]

        if kind == "click":
            wave_seg = synth_click(TARGET_SR, duration=dur, freq=cue.get("freq", 1900.0))
        elif kind == "whoosh":
            wave_seg = synth_whoosh(TARGET_SR, duration=dur, f0=cue.get("f0", 160.0), f1=cue.get("f1", 620.0))
        elif kind == "hum":
            wave_seg = synth_hum(TARGET_SR, duration=dur, base_freq=cue.get("freq", 100.0))
        else:
            continue

        end_idx = min(start_idx + len(wave_seg), total_samples)
        if end_idx > start_idx:
            mix[start_idx:end_idx] += wave_seg[: end_idx - start_idx] * gain

    if silence_window is not None:
        s0 = max(0, int(round(silence_window[0] * TARGET_SR)))
        s1 = min(total_samples, int(round(silence_window[1] * TARGET_SR)))
        mix[s0:s1] = 0.0

    peak = np.max(np.abs(mix))
    if peak > 1e-6:
        mix = (mix / peak) * target_peak

    pcm = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(TARGET_SR)
        wf.writeframes(pcm.tobytes())

    print(f"[OK] {out_path}: {TARGET_SR} Hz PCM, durasi {total_sec:.3f}s, peak={target_peak:.2f}")


if __name__ == "__main__":
    sample_cues = [
        {"type": "whoosh", "start": 1.6, "duration": 0.45, "gain": 0.9},
        {"type": "click", "start": 11.5, "duration": 0.05, "gain": 1.0, "freq": 2100.0},
        {"type": "hum", "start": 21.0, "duration": 3.2, "gain": 0.65, "freq": 120.0},
        {"type": "click", "start": 27.4, "duration": 0.06, "gain": 1.0, "freq": 1650.0},
        {"type": "whoosh", "start": 31.8, "duration": 0.50, "gain": 0.85, "f0": 520.0, "f1": 170.0},
    ]
    build_sfx_track(total_sec=34.5, cues=sample_cues, silence_window=(19.2, 20.1))
