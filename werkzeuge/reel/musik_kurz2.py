# Musik für Kurz-Reels 2.0 (komplett synthetisch, keine fremden Samples, lizenzfrei selbst erzeugt)
# Aufruf: python3 musik_kurz2.py <ziel.wav> <takt.json> [seed] [transponieren]
# takt.json kommt von render-kurz.js (Vorlage reel-kurz2.html): BPM, Dauer, Schnitte, Pops, Zähl-Stellen.
# - Beat: Kick, Clap, Hi-Hats mit Rollen, Sub-Bass und Pads mit Sidechain-Pumpen, Pluck-Arpeggio
# - Sound-Design auf dem Bild: Whoosh vor jedem Schnitt, Einschlag auf dem Schnitt, Pops, Zähl-Ticks, Riser zum Loop
# - Loop: Das Ende läuft nahtlos in den Anfang (Nachklang wird vorne eingerechnet)
# - Lautheit: auf ca. -14 LUFS (integriert, gemessen mit ffmpeg ebur128), Spitzen unter -1 dBFS
import json, re, subprocess, sys, tempfile, wave, os
import numpy as np

SR = 44100
ziel, taktdatei = sys.argv[1], sys.argv[2]
SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 7
TRANS = int(sys.argv[4]) if len(sys.argv) > 4 else 0
T = json.load(open(taktdatei))
BPM = T["bpm"]; BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4
DAUER = T["dauer"]; N = int(round(DAUER * SR)); RAND = int(3 * SR)
L = N + RAND
rng = np.random.default_rng(SEED)

def filt(x, hz, hoch=False, ordnung=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    lp = 1 / np.sqrt(1 + (f / hz) ** ordnung)
    X *= (1 - lp) if hoch else lp
    return np.fft.irfft(X, len(x))

def add(spur, t0, k, pan=0.0):
    i = int(round(t0 * SR))
    if i < 0: k = k[-i:]; i = 0
    if i >= spur.shape[0]: return
    n = min(len(k), spur.shape[0] - i)
    spur[i:i + n, 0] += k[:n] * (1 - max(0, pan))
    spur[i:i + n, 1] += k[:n] * (1 + min(0, pan))

def hz(m): return 440 * 2 ** ((m + TRANS - 69) / 12)
def zeit(n): return np.arange(int(n * SR)) / SR

# ---------------------------------------------------------------- Instrumente
def kick():
    t = zeit(0.45); f = 48 + 150 * np.exp(-t * 35)
    k = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * (1 - np.exp(-t * 4000))
    klick = filt(rng.standard_normal(len(t)), 3000, True) * np.exp(-t * 300) * 0.25
    return np.tanh((k + klick) * 1.6)

def clap():
    t = zeit(0.35); r = filt(filt(rng.standard_normal(len(t)), 1100, True), 6000)
    e = sum(np.exp(-np.clip(t - d, 0, None) * 60) * (t >= d) for d in (0, 0.011, 0.022)) / 3 + np.exp(-t * 18) * 0.6
    return r * e * 0.9

def hat(laut=1.0, offen=False):
    t = zeit(0.25 if offen else 0.06)
    return filt(rng.standard_normal(len(t)), 8500, True) * np.exp(-t * (14 if offen else 70)) * 0.2 * laut

def crash():
    t = zeit(2.5)
    return filt(rng.standard_normal(len(t)), 5000, True) * np.exp(-t * 2.2) * 0.14

def sub(m, dauer):
    t = zeit(dauer); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return np.tanh(s * 1.4) * (1 - np.exp(-t * 200)) * np.clip((dauer - t) / 0.03, 0, 1)

def saege(f, t, verstimmt=0.0):
    ph = (f * (1 + verstimmt)) * t
    return 2 * (ph - np.floor(ph + 0.5))

def pad(midis, dauer):
    t = zeit(dauer); l = np.zeros(len(t)); r = np.zeros(len(t))
    for m in midis:
        f = hz(m)
        l += saege(f, t, -0.006) + 0.6 * saege(f, t, 0.011)
        r += saege(f, t, 0.006) + 0.6 * saege(f, t, -0.011)
    e = (1 - np.exp(-t * 6)) * np.clip((dauer - t) / 0.15, 0, 1)
    return np.stack([filt(l, 1800), filt(r, 1800)], 1) * e[:, None] / len(midis)

def pluck(m, dauer=0.3):
    t = zeit(dauer); f = hz(m)
    hell = saege(f, t) + 0.5 * np.sin(2 * np.pi * 2 * f * t)
    dunkel = np.sin(2 * np.pi * f * t)
    env = np.exp(-t * 30)
    return (dunkel + (hell - dunkel) * env) * np.exp(-t * 9) * (1 - np.exp(-t * 2000))

def whoosh(dauer=0.4):
    t = zeit(dauer); x = rng.standard_normal(len(t))
    # Rauschen, dessen Helligkeit ansteigt: mehrere Bänder nacheinander einblenden
    teile = [filt(filt(x, f0, True), f0 * 2.5) for f0 in (400, 900, 2000, 4500)]
    p = t / dauer; s = np.zeros(len(t))
    for i, b in enumerate(teile):
        s += b * np.clip(1 - np.abs(p * 4 - i - 0.5) / 1.6, 0, 1)
    return s * (p ** 1.6) * np.clip((dauer - t) / 0.01, 0, 1) * 0.9

def einschlag():
    t = zeit(0.9); f = 35 + 80 * np.exp(-t * 18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.9 + filt(rng.standard_normal(len(t)), 900) * np.exp(-t * 10) * 0.35

def pop(m=84):
    t = zeit(0.12); f = hz(m) * (1 + 1.2 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40) * (1 - np.exp(-t * 3000)) * 0.5

def tick():
    t = zeit(0.03)
    return np.sin(2 * np.pi * hz(100) * t) * np.exp(-t * 220) * 0.28

def riser(dauer):
    t = zeit(dauer); p = t / dauer
    f = hz(57) * 2 ** (p * 2)
    ton = saege(1, np.cumsum(f) / SR) * 0.3
    rausch = filt(rng.standard_normal(len(t)), 2500, True) * 0.5
    return filt(ton, 3000) * p ** 2 + rausch * p ** 3

# ---------------------------------------------------------------- Arrangement (vi-IV-I-V in C, je ein Takt)
AKK = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 60], [55, 59, 62, 67]]
WURZ = [33, 29, 36, 31]
takte = int(round(DAUER / BAR))
drums = np.zeros((L, 2)); bass = np.zeros((L, 2)); pads = np.zeros((L, 2)); lead = np.zeros((L, 2)); sfx = np.zeros((L, 2))
pump = np.ones(L)
muster = rng.integers(0, 3)
for b in range(takte + 1):
    t0 = b * BAR; a = b % 4
    letzter = b == takte - 1
    add(pads, t0, np.zeros(1))
    pd = pad(AKK[a], BAR)
    i = int(t0 * SR); n = min(len(pd), L - i)
    if n > 0: pads[i:i + n] += pd[:n]
    for s in range(4):  # Kick auf allen Vierteln (treibend), im letzten Takt nur halb
        if letzter and s >= 2: continue
        add(drums, t0 + s * BEAT, kick())
        j = int((t0 + s * BEAT) * SR); k = int(0.28 * SR)
        if j < L: seg = min(k, L - j); pump[j:j + seg] = np.minimum(pump[j:j + seg], 0.35 + 0.65 * (np.arange(seg) / k) ** 0.6)
    for s in (1, 3):
        add(drums, t0 + s * BEAT, clap(), 0.05)
    for s in range(16):
        if s % 2 == 0: add(drums, t0 + s * S16, hat(0.55), -0.25)
        else: add(drums, t0 + s * S16, hat(0.6 if s % 4 == 2 else 0.45, offen=(s % 4 == 2)), 0.25)
    if b % 2 == 1:  # Hi-Hat-Rolle am Taktende
        for k in range(8): add(drums, t0 + 3.5 * BEAT + k * S16 / 2, hat(0.35 + k * 0.06), 0.2)
    # Bass: Achtel-Puls auf dem Grundton
    for s in range(8):
        add(bass, t0 + s * BEAT / 2 + 0.01, sub(WURZ[a] + (12 if s in (3, 7) and muster == 1 else 0), BEAT / 2 * 0.85))
    # Pluck-Arpeggio (Muster je nach Seed)
    tonfolge = [0, 1, 2, 3, 2, 1, 2, 3] if muster == 0 else [0, 2, 1, 3, 0, 2, 3, 2] if muster == 1 else [3, 2, 1, 0, 1, 2, 3, 2]
    for s in range(16):
        if s % 2 and muster != 2: continue
        m = AKK[a][tonfolge[(s // (1 if muster == 2 else 2)) % 8]] + 12
        add(lead, t0 + s * S16, pluck(m) * (0.9 if s % 4 == 0 else 0.6), 0.3 if (s // 2) % 2 else -0.3)
# Crash auf dem ersten Schlag (kommt bei jedem Loop-Durchlauf wieder)
add(drums, 0, crash()); add(drums, DAUER, crash())
# Riser und Snare-Wirbel in den Loop-Punkt
add(sfx, DAUER - BAR, riser(BAR) * 0.55)
for k in range(16): add(drums, DAUER - BEAT * 2 + k * BEAT * 2 / 16, clap() * (0.15 + k * 0.04))

# ---------------------------------------------------------------- Sound-Design passend zum Bild
for c in T["schnitte"]:
    w = whoosh(0.38); add(sfx, c - 0.38, w * 0.7, -0.3); add(sfx, c - 0.38, w * 0.7, 0.3)
    add(sfx, c, einschlag() * 0.5)
for c in T.get("impacts", []): add(sfx, c, einschlag() * 0.8)
for k, c in enumerate(T.get("pops", [])): add(sfx, c, pop([84, 88, 91, 86][k % 4]) * 0.9, [-0.2, 0.2][k % 2])
for a, b in T.get("ticks", []):
    x = a; k = 0
    while x < b:
        add(sfx, x, tick() * (0.6 + 0.4 * k / 20)); x += 0.055 + 0.03 * ((x - a) / max(b - a, 1e-3)) ** 2; k += 1

# ---------------------------------------------------------------- Mischen
pads = np.stack([filt(pads[:, 0], 3000), filt(pads[:, 1], 3000)], 1) * pump[:, None]
bass = np.stack([filt(bass[:, 0], 250)] * 2, 1) * pump[:, None]
lead = np.stack([filt(lead[:, 0], 6000), filt(lead[:, 1], 6000)], 1) * (0.55 + 0.45 * pump[:, None])
# kleiner Raum für Lead und Pads (Echo 3/16)
d = int(S16 * 3 * SR)
for spur, anteil in ((lead, 0.3), (pads, 0.15)):
    echo = np.zeros_like(spur); echo[d:] = spur[:-d, ::-1] * anteil; echo[2 * d:] += spur[:-2 * d] * anteil * 0.5
    spur += echo
mix = drums * 0.62 + bass * 0.55 + pads * 0.22 + lead * 0.2 + sfx * 0.55
# Loop: Nachklang nach dem Ende vorne einrechnen, dann genau auf die Videolänge schneiden
mix[:RAND] += mix[N:N + RAND]
mix = mix[:N]
mix = np.tanh(mix * 1.2) / 1.2   # sanfte Sättigung als Bus-Kompressor

def schreibe(pfad, x):
    with wave.open(pfad, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())

def lufs(x):
    with tempfile.TemporaryDirectory() as tmp:
        p = os.path.join(tmp, "m.wav"); schreibe(p, x)
        # Für die Messung zweimal hintereinander (wie im Loop), damit kurze Reels nicht am Gating scheitern
        out = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-i", p, "-filter_complex", "[0][1]concat=n=2:v=0:a=1,ebur128=peak=true", "-f", "null", "-"],
                             capture_output=True, text=True).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
    pk = float(re.findall(r"Peak:\s+(-?[\d.inf]+) dBFS", out)[-1]) if "Peak:" in out else 0
    return i, pk

ZIEL_LUFS, DECKE = -14.0, 10 ** (-1.2 / 20)
mix /= np.max(np.abs(mix)) + 1e-9
for _ in range(5):
    i, pk = lufs(mix)
    if abs(i - ZIEL_LUFS) < 0.3: break
    mix *= 10 ** ((ZIEL_LUFS - i) / 20)
    # weicher Begrenzer: nur über 80 % der Decke eingreifen
    s = DECKE * 0.8; a = np.abs(mix); ueber = a > s
    mix[ueber] = np.sign(mix[ueber]) * (s + (DECKE - s) * np.tanh((a[ueber] - s) / (DECKE - s)))
i, pk = lufs(mix)
schreibe(ziel, mix)
print(f"ok, {BPM} BPM, {DAUER:.2f} s, {i:.1f} LUFS, Spitze {pk:.1f} dBFS")
