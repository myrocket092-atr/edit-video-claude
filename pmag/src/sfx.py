# Synthesize SFX track from cue list: python3 sfx.py cues.json out.wav
import json, sys, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(7)
def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def punch(big=False):
    n = int(SR * (0.6 if big else 0.35)); t = np.arange(n) / SR
    f = (55 if big else 75) + (180 if big else 140) * np.exp(-t * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.18 if big else 0.09)
    noise = rng.standard_normal(n) * env(n, 0.001, 0.025) * 0.6
    x = body * (1.2 if big else 1) + noise
    return np.tanh(x * 2.2) * (0.95 if big else 0.75)
def bell():
    n = int(SR * 1.6); t = np.arange(n) / SR; x = np.zeros(n)
    for k, (fr, a) in enumerate([(880, 1), (2210, .5), (3520, .3), (1320, .25)]):
        x += a * np.sin(2 * np.pi * fr * t) * np.exp(-t * (2.5 + k))
    x2 = np.zeros(n); off = int(SR * 0.22); x2[off:] = x[:n - off] * 0.8
    return (x + x2) * 0.22
def whoosh():
    n = int(SR * 0.35); w = rng.standard_normal(n)
    k = np.hanning(n) ** 2
    w = np.convolve(w, np.ones(12) / 12, 'same')
    return w * k * 0.35
def slam():
    return np.concatenate([whoosh()[: int(SR * 0.12)] * 0.7, punch(False) * 0.8])
def pop():
    n = int(SR * 0.12); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (500 + 900 * t / 0.12) * t) * env(n, 0.001, 0.04) * 0.4
def swish():
    n = int(SR * 0.16); w = rng.standard_normal(n); w = w - np.convolve(w, np.ones(6) / 6, 'same')
    return w * np.hanning(n) ** 3 * 0.25
def block():
    n = int(SR * 0.22); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (260 + 300 * np.exp(-t * 40)) * t) * env(n, 0.001, 0.05)
    x += rng.standard_normal(n) * env(n, 0.0005, 0.012) * 0.8
    return np.tanh(x * 2) * 0.6
def slowmo():
    n = int(SR * 0.9); t = np.arange(n) / SR
    f = 160 * np.exp(-t * 2.2) + 40
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.05) * np.exp(-t * 2.5)
    w = np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same') * np.exp(-t * 3) * 0.6
    return (x + w) * 0.6
LIB = {'block': block, 'slowmo': slowmo, 'swish': swish, 'punch': lambda: punch(), 'bigpunch': lambda: punch(True), 'bell': bell, 'whoosh': whoosh, 'slam': slam, 'pop': pop}
cfg = json.load(open(sys.argv[1]))
out = np.zeros(int(SR * (cfg['duration'] + 2)))
for c in cfg['sfx']:
    s = LIB[c['type']](); i = int(c['t'] * SR)
    out[i:i + len(s)] += s[: len(out) - i]
out = out[: int(SR * cfg['duration'])]
out = np.tanh(out * 1.1) * 0.85
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
st = np.stack([pcm, pcm], 1)
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
