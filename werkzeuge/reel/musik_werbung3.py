# Eigene Trailer-Musik für werbung3.html (36 s, 100 BPM, komplett synthetisch, keine fremden Samples).
# Aufruf: python3 musik_werbung3.py <ziel.wav>
# Aufbau (1 Takt = 2,4 s):
#   Takt 0-1   Hook: Einschlag, dunkles Pad, leises Ticken
#   Takt 2     Puls setzt ein
#   Takt 3-6   Screenshot-Schnitte: Bass-Schlag + Trommel auf jeden Schnitt, Puls wird heller
#   Takt 7     Riser + Wirbel, kurze Stille
#   Takt 8-11  Drop: großer Blechbläser-Schlag, volle Trommeln, Akkorde
#   Takt 12-14 Schluss: letzter Schlag, Glocken-Motiv, sauberes Ausklingen
import sys, wave
import numpy as np

SR = 44100
BPM = 100
BEAT = 60 / BPM
BAR = 4 * BEAT
DAUER = 15 * BAR            # 36 s
N = int(SR * DAUER)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def filt(x, f_hz, hoch=False, steil=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    lp = 1 / np.sqrt(1 + (f / f_hz) ** steil)
    X *= (1 - lp) if hoch else lp
    return np.fft.irfft(X, len(x))

def add(spur, t0, k, laut=1.0):
    i = int(round(t0 * SR))
    if i >= spur.shape[-1] or i < 0: return
    n = min(k.shape[-1], spur.shape[-1] - i)
    spur[..., i:i + n] += k[..., :n] * laut

def huelle(n, a, r, dauer):
    t = np.arange(n) / SR
    return np.clip(t / a, 0, 1) * np.clip((dauer - t) / r, 0, 1)

def saege(f, t, stimmen=5, verstimmt=0.12):
    """Breite Supersaw-Fläche (bandbegrenzt über wenige Obertöne)."""
    s = np.zeros_like(t)
    for v in range(stimmen):
        d = (v - (stimmen - 1) / 2) * verstimmt
        ff = f * 2 ** (d / 12)
        ph = rng.uniform(0, 2 * np.pi)
        for k in range(1, 14):
            if ff * k > 9000: break
            s += np.sin(2 * np.pi * ff * k * t + ph * k) / k
    return s / stimmen

# ---------- Instrumente ----------
def pad(midis, dauer, hell=1200):
    n = int(dauer * SR); t = np.arange(n) / SR
    s = sum(saege(hz(m), t, 4, 0.15) for m in midis) / len(midis)
    s = filt(s, hell)
    return s * huelle(n, 1.2, 1.0, dauer)

def puls(m, dauer, offen):
    """Achtel-Ostinato (gezupfte Säge), offen = Filter 0..1."""
    n = int(dauer * SR); t = np.arange(n) / SR
    s = saege(hz(m), t, 3, 0.08) + 0.5 * saege(hz(m + 12), t, 2, 0.05)
    s = filt(s, 500 + 4000 * offen)
    return s * (1 - np.exp(-t * 400)) * np.exp(-t * 9)

def subhit(m=26, dauer=2.4, laut=1.0):
    """Tiefer Trailer-Einschlag: Sinus mit Pitch-Drop + Rauschschlag."""
    n = int(dauer * SR); t = np.arange(n) / SR
    f = hz(m) * (1 + 2.5 * np.exp(-t * 18))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    s = np.tanh(s * 2.2) / np.tanh(2.2) * np.exp(-t * 1.4)
    knall = filt(rng.standard_normal(n), 900) * np.exp(-t * 22) * 0.9
    return (s + knall) * (1 - np.exp(-t * 2000)) * laut * np.clip((dauer - t) / 0.2, 0, 1)

def braaam(midis, dauer):
    """Blechbläser-artiger Drop-Schlag: tiefe Sägen, Filter öffnet und schließt."""
    n = int(dauer * SR); t = np.arange(n) / SR
    s = sum(saege(hz(m), t, 5, 0.2) for m in midis) / len(midis)
    s = np.tanh(s * 3)
    # zeitlich veränderlicher Tiefpass in Blöcken
    out = np.zeros(n); blk = 2048
    for i in range(0, n, blk):
        tt = i / SR
        fc = 300 + 2600 * np.exp(-tt * 1.3) * min(1, tt * 25 + 0.2)
        seg = s[max(0, i - blk):i + blk]
        y = filt(seg, fc)
        out[i:i + blk] = y[(i - max(0, i - blk)):(i - max(0, i - blk)) + min(blk, n - i)]
    return out * huelle(n, 0.01, 0.6, dauer) * np.exp(-t * 0.5)

def taiko(laut=1.0, tief=1.0):
    t = np.arange(int(0.9 * SR)) / SR
    f = (70 + 90 * np.exp(-t * 25)) * tief
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)
    fell = filt(rng.standard_normal(len(t)), 1500) * np.exp(-t * 40) * 0.5
    return (s + fell) * (1 - np.exp(-t * 3000)) * laut

def snare(laut=1.0):
    t = np.arange(int(0.35 * SR)) / SR
    r = filt(rng.standard_normal(len(t)), 1500, True) * np.exp(-t * 16) * 0.7
    ton = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5
    return filt((r + ton) * (1 - np.exp(-t * 3000)), 8000) * laut

def tick(laut=1.0):
    t = np.arange(int(0.04 * SR)) / SR
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 160) * 0.25 * laut

def glocke(m, dauer):
    n = int(dauer * SR); t = np.arange(n) / SR
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 3) + 0.25 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 6)
    return s * (1 - np.exp(-t * 600)) * np.exp(-t * 1.2) * np.clip((dauer - t) / 0.3, 0, 1)

def riser(dauer):
    n = int(dauer * SR); t = np.arange(n) / SR
    x = t / dauer
    r = rng.standard_normal(n)
    out = np.zeros(n); blk = 4096
    for i in range(0, n, blk):
        fc = 400 + 7000 * (i / n) ** 2
        out[i:i + blk] = filt(r[i:i + blk], fc)
    f = 110 * 2 ** (x * 3)
    ton = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    return (out * 0.8 + ton) * x ** 2

def becken(dauer=3.0):
    t = np.arange(int(dauer * SR)) / SR
    return filt(rng.standard_normal(len(t)), 5000, True) * np.exp(-t * 1.3) * 0.35 * (1 - np.exp(-t * 2000))

def hall(x, laenge=2.6, nass=0.3):
    n = int(laenge * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 3.2)
    ir = filt(ir, 4000); ir /= np.sqrt(np.sum(ir ** 2))
    m = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x)]
    return x * (1 - nass) + y * nass * 1.6

# ---------- Harmonie: Dm – Bb – F – C ----------
AKK = [[50, 53, 57, 62], [46, 50, 53, 58], [45, 48, 53, 57], [43, 48, 52, 55]]
WURZEL = [38, 34, 41, 36]

pads = np.zeros(N); pulsspur = np.zeros(N); bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N); blech = np.zeros(N); bell = np.zeros(N)

# Hook: sofortiger Einschlag + Pad
add(drums, 0.0, subhit(26, 4.0, 1.1))
add(fx, 0.0, becken(4.0), 0.6)
# Herzschlag im zweiten Hook-Takt (Spannung halten)
for k in (0, 0.35, 2, 2.35):
    add(drums, BAR + k * BEAT, taiko(0.55 if k in (0, 2) else 0.35, 0.8))
for b in range(15):
    t0 = b * BAR; c = b % 4
    if b < 12:
        laut = [0.7, 0.8, 0.7, 0.8, 0.85, 0.9, 0.95, 1.0][min(b, 7)] if b < 8 else 1.2
        add(pads, t0, pad(AKK[c], BAR + 0.6, 900 + 160 * b), laut)
    # leises Uhr-Ticken im Hook (rechnen im Kopf)
    if b < 2:
        for k in range(8):
            add(fx, t0 + k * BEAT / 2, tick(0.5 + 0.5 * (k % 2 == 0)))
    # Achtel-Puls ab Takt 2
    if 2 <= b < 12 and b != 7:
        offen = min(1, (b - 2) / 5) if b < 8 else 1.0
        for k in range(8):
            m = WURZEL[c] + 12 + (7 if k in (3, 7) else 0)
            add(pulsspur, t0 + k * BEAT / 2, puls(m, BEAT / 2 * 0.95, offen), 0.6 + 0.2 * (k % 2 == 0))
    if b == 7:  # vor dem Drop: Puls läuft halb weiter, Filter zu
        for k in range(6):
            add(pulsspur, t0 + k * BEAT / 2, puls(WURZEL[c] + 12, BEAT / 2 * 0.95, 0.4), 0.6)

# Schnitte (Takt 2 bis 6): Bass-Schlag + Taiko auf jeden Schnitt
for b in range(2, 7):
    t0 = b * BAR
    add(drums, t0, subhit(26 if b % 2 else 29, 1.6, 0.75))
    add(drums, t0, taiko(0.9))
    add(drums, t0 + 2 * BEAT + BEAT / 2, taiko(0.45, 1.2))
    add(drums, t0 + 3 * BEAT, taiko(0.55, 1.1))
    add(bass, t0, filt(saege(hz(WURZEL[b % 4] - 12), np.arange(int(BAR * SR)) / SR, 2, 0.05), 200) * huelle(int(BAR * SR), 0.01, 0.3, BAR) * np.exp(-np.arange(int(BAR * SR)) / SR * 0.8), 0.9)

# Takt 7: Riser + Wirbel, kurze Stille vor dem Drop
T7 = 7 * BAR
add(fx, T7, riser(BAR - 0.15), 0.9)
for k in range(24):
    tt = T7 + BAR * (1 - (1 - k / 24) ** 1.6) * 0.92
    add(drums, tt, snare(0.15 + 0.6 * k / 24))
add(drums, T7, taiko(0.8))

# Drop ab Takt 8: Schlag auf jede Einblendung
for b in range(8, 12):
    t0 = b * BAR; c = b % 4
    add(blech, t0, braaam([WURZEL[c] - 12, WURZEL[c], WURZEL[c] + 7], BAR), 1.0 if b == 8 else 0.7)
    add(drums, t0, subhit(26, 2.0, 1.0 if b == 8 else 0.8))
    add(fx, t0, becken(2.4), 0.8 if b == 8 else 0.45)
    for k, (s, l) in enumerate([(0, 1.0), (1, 0.6), (1.5, 0.5), (2, 0.9), (3, 0.6), (3.5, 0.7), (3.75, 0.5)]):
        add(drums, t0 + s * BEAT, taiko(l))
    add(drums, t0 + BEAT, snare(0.6)); add(drums, t0 + 3 * BEAT, snare(0.7))
    n = int(BAR * SR); tt = np.arange(n) / SR
    add(bass, t0, filt(saege(hz(WURZEL[c] - 12), tt, 3, 0.08), 260) * huelle(n, 0.01, 0.2, BAR), 1.0)
    if b == 11:  # Wirbel ins Outro
        for k in range(12):
            add(drums, t0 + 3 * BEAT + k * BEAT / 12, snare(0.2 + 0.05 * k))

# Schluss ab Takt 12
T12 = 12 * BAR
REST = DAUER - T12
add(drums, T12, subhit(26, REST, 1.1))
add(blech, T12, braaam([26, 38, 45, 50], 3.5), 0.8)
add(fx, T12, becken(5.0), 0.8)
add(pads, T12, pad([50, 53, 57, 62, 69], REST, 1400) * np.clip((REST - np.arange(int(REST * SR)) / SR) / 4.0, 0, 1), 1.3)
for k, m in enumerate([74, 77, 81, 86]):
    add(bell, T12 + 0.6 + k * BEAT / 2, glocke(m, 4.0), 0.9 - 0.1 * k)
add(bell, T12 + 0.6 + 2 * BEAT + BEAT, glocke(81, 4.0), 0.5)

# ---------- Mischung ----------
pads = hall(pads, 3.0, 0.45)
pulsspur = hall(pulsspur, 1.6, 0.25)
bell = hall(bell, 3.5, 0.5)
blech = hall(blech, 2.6, 0.3)
drums = hall(drums, 1.8, 0.22)
bass = filt(bass, 220)

L = pads * 0.32 + pulsspur * 0.30 + bass * 0.45 + drums * 0.62 + fx * 0.45 + blech * 0.42 + bell * 0.22
# leichte Stereobreite: Puls und Glocke versetzt
verz = int(0.012 * SR)
R = L.copy()
R[verz:] += (pulsspur[:-verz] - pulsspur[verz:]) * 0.12 + (pads[:-verz] - pads[verz:]) * 0.1
mix = np.stack([L, R])
# Ein- und Ausblenden: Ende sauber ausklingen
mix *= np.clip(t_all / 0.005, 0, 1) * np.clip((DAUER - t_all) / 2.5, 0, 1) ** 1.5
# Lautheit: normalisieren, weich begrenzen (nicht übersteuern), Spitze -1 dBFS
mix /= np.percentile(np.abs(mix), 99.9)
mix = np.tanh(mix * 0.9) / np.tanh(0.9)
mix *= 10 ** (-1 / 20) / np.max(np.abs(mix))

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype("<i2").tobytes())
print("ok", round(DAUER, 2), "s, BPM", BPM)
