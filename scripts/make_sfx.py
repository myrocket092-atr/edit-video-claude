"""
Jana sound effect & muzik ringkas (tanpa lesen pihak ketiga) ke public/sfx/.
Guna: python scripts/make_sfx.py
"""

import wave
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "sfx"
rng = np.random.default_rng(7)


def save(name: str, x: np.ndarray) -> None:
    x = np.clip(x / (np.max(np.abs(x)) + 1e-9) * 0.9, -1, 1)
    data = (x * 32767).astype(np.int16)
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("✓", name, f"{len(x) / SR:.1f}s")


def t(d: float) -> np.ndarray:
    return np.arange(int(SR * d)) / SR


def lowpass(x: np.ndarray, a: float) -> np.ndarray:
    y = np.zeros_like(x)
    for i in range(1, len(x)):
        y[i] = y[i - 1] + a * (x[i] - y[i - 1])
    return y


def env(n: int, attack: float, release: float) -> np.ndarray:
    e = np.ones(n)
    a, r = int(attack * SR), int(release * SR)
    if a:
        e[:a] = np.linspace(0, 1, a)
    if r:
        e[-r:] = np.linspace(1, 0, r)
    return e


# Drone seram: dua nada rendah yang "berdenyut" + hembusan angin, makin tegang
def drone(d=16.0):
    x = t(d)
    rise = 1 + 0.25 * (x / d) ** 3
    s = 0.5 * np.sin(2 * np.pi * 55 * rise * x) + 0.45 * np.sin(2 * np.pi * 58.3 * rise * x)
    s += 0.2 * np.sin(2 * np.pi * 110.7 * rise * x) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.2 * x))
    wind = lowpass(rng.standard_normal(len(x)), 0.02) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * x))
    return (s + 1.5 * wind) * env(len(x), 2.0, 1.0) * (0.6 + 0.4 * x / d)


def thump(f=55, d=0.25):
    x = t(d)
    return np.sin(2 * np.pi * f * x * (1 - 0.4 * x / d)) * np.exp(-x * 18)


def heartbeat():
    out = np.zeros(int(SR * 0.7))
    a, b = thump(60), thump(52)
    out[: len(a)] += a
    k = int(0.22 * SR)
    out[k : k + len(b)] += 0.8 * b
    return out


def stinger(d=2.2):
    x = t(d)
    freqs = [233, 247, 349, 370, 466, 494, 740, 784]
    s = sum(np.sin(2 * np.pi * f * x + rng.random() * 6) for f in freqs)
    s += 3 * rng.standard_normal(len(x)) * np.exp(-x * 6)
    s += 2.5 * thump(45, d)
    return s * np.exp(-x * 1.6) * env(len(x), 0.005, 0.3)


def static(d=0.6):
    x = t(d)
    n = rng.standard_normal(len(x))
    n = n - lowpass(n, 0.15)
    crackle = (rng.random(len(x)) > 0.995) * rng.standard_normal(len(x)) * 4
    return (n + crackle) * env(len(x), 0.01, 0.15)


def beep(d=0.14):
    x = t(d)
    return np.sin(2 * np.pi * 1046 * x) * env(len(x), 0.005, 0.04)


def whistle_down(d=0.9):
    x = t(d)
    f = 1800 * (1 - 0.7 * x / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    vib = 1 + 0.03 * np.sin(2 * np.pi * 7 * x)
    return np.sin(ph * vib) * env(len(x), 0.02, 0.15)


def happy_music(d=14.0, bpm=118):
    """Muzik ceria: pluck arpeggio C–G–Am–F + kick + clap."""
    x = t(d)
    out = np.zeros(len(x))
    beat = 60 / bpm
    chords = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)
    step = beat / 2
    n_steps = int(d / step)
    for i in range(n_steps):
        chord = chords[(i // 8) % 4]
        note = chord[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + 12
        st = int(i * step * SR)
        nd = t(0.4)
        tone = (np.sin(2 * np.pi * midi(note) * nd) + 0.4 * np.sin(2 * np.pi * 2 * midi(note) * nd)) * np.exp(-nd * 9)
        seg = out[st : st + len(tone)]
        seg += 0.35 * tone[: len(seg)]
        if i % 2 == 0:  # bass
            bt = t(0.3)
            bass = np.sin(2 * np.pi * midi(chord[0] - 12) * bt) * np.exp(-bt * 6)
            seg2 = out[st : st + len(bass)]
            seg2 += 0.5 * bass[: len(seg2)]
    for i in range(int(d / beat)):
        st = int(i * beat * SR)
        k = thump(70, 0.2) if i % 2 == 0 else (rng.standard_normal(int(0.12 * SR)) * np.exp(-t(0.12) * 30) * 0.6)
        seg = out[st : st + len(k)]
        seg += 0.6 * k[: len(seg)]
    return out * env(len(x), 0.05, 1.2)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    save("drone.wav", drone())
    save("heartbeat.wav", heartbeat())
    save("stinger.wav", stinger())
    save("static.wav", static())
    save("beep.wav", beep())
    save("whistle.wav", whistle_down())
    save("happy.wav", happy_music())
