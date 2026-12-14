# Eigener Hip-Hop-Beat (komplett synthetisch, keine fremden Samples)
import numpy as np, wave, os

SR = 44100
DAUER = float(os.environ.get("DAUER", "17.5"))   # Länge in Sekunden (Standard: 17,5 s Werbe-Reel)
BAR = 15.0 / 6           # 5 Takte bis zum Outro (96 BPM)
BEAT = BAR / 4
S16 = BEAT / 4
SWING = S16 * 0.28       # Hip-Hop-Swing auf den ungeraden Sechzehnteln
TAKTE = max(2, int((DAUER - 2.5) / BAR))   # Takte bis zum Outro (17,5 s → 6)
N = int(SR * DAUER)
rng = np.random.default_rng(11)
t_all = np.arange(N) / SR

def filt(x, hz, hoch=False):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    lp = 1 / np.sqrt(1 + (f / hz) ** 4)
    X *= (1 - lp) if hoch else lp
    return np.fft.irfft(X, len(x))

def add(spur, t0, k):
    i = int(t0 * SR)
    if i >= len(spur): return
    n = min(len(k), len(spur) - i); spur[i:i + n] += k[:n]

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def pos(b, s16): return b * BAR + s16 * S16 + (SWING if s16 % 2 else 0)

# ---------- Instrumente ----------
def rhodes(midis, dauer):
    n = int(dauer * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for m in midis:
        f = hz(m)
        s += np.sin(2 * np.pi * f * t) * 0.6 + np.sin(2 * np.pi * 2 * f * t) * 0.2 * np.exp(-t * 3)
    e = (1 - np.exp(-t * 80)) * np.exp(-t * 0.7) * np.clip((dauer - t) / 0.06, 0, 1)
    return s * e * (1 + 0.07 * np.sin(2 * np.pi * 4 * t)) / len(midis)

def glocke(m, dauer):  # weicher Glocken-/Piano-Klang für die Melodie
    n = int(dauer * SR); t = np.arange(n) / SR
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.15 * np.sin(2 * np.pi * 4.01 * f * t) * np.exp(-t * 12)
    return s * (1 - np.exp(-t * 400)) * np.exp(-t * 3) * np.clip((dauer - t) / 0.04, 0, 1)

def bass808(m, dauer):
    n = int(dauer * SR); t = np.arange(n) / SR
    f = hz(m) * (1 + 0.5 * np.exp(-t * 40))           # kurzer Pitch-Drop wie beim 808
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    s = np.tanh(s * 1.6) / np.tanh(1.6)                # leicht angezerrt = mehr Druck am Handy
    return s * (1 - np.exp(-t * 300)) * np.exp(-t * 1.1) * np.clip((dauer - t) / 0.05, 0, 1)

def kick():
    t = np.arange(int(0.4 * SR)) / SR
    f = 45 + 120 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * (1 - np.exp(-t * 3000))

def snare():
    t = np.arange(int(0.32 * SR)) / SR
    rausch = filt(rng.standard_normal(len(t)), 1800, True) * np.exp(-t * 14) * 0.6
    ton = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 22) * 0.6
    return filt((rausch + ton) * (1 - np.exp(-t * 3000)), 7500)

def hat(laut=1.0):
    t = np.arange(int(0.05 * SR)) / SR
    return filt(rng.standard_normal(len(t)), 8000, True) * np.exp(-t * 65) * (1 - np.exp(-t * 3000)) * 0.16 * laut

def becken():
    t = np.arange(int(2.6 * SR)) / SR
    return filt(rng.standard_normal(len(t)), 4500, True) * np.exp(-t * 1.6) * 0.22 * (1 - np.exp(-t * 3000))

# ---------- Arrangement: Am7 – Fmaj7 – Cmaj7 – G ----------
akkorde = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 67]]
wurzel = [33, 29, 36, 31]
# (Start in Achteln, Länge in Achteln, Ton)
melodie = [[(0, 1, 76), (1, 1, 76), (2, 2, 79), (4, 1, 76), (5, 1, 72), (6, 2, 69)],
           [(0, 1, 77), (1, 1, 77), (2, 2, 79), (4, 1, 77), (5, 1, 72), (6, 2, 69)],
           [(0, 1, 79), (1, 1, 79), (2, 2, 81), (4, 1, 79), (5, 1, 76), (6, 2, 72)],
           [(0, 1, 74), (1, 1, 76), (2, 1, 74), (3, 1, 71), (4, 3, 74), (7, 1, 71)]]

keys = np.zeros(N); lead = np.zeros(N); bs = np.zeros(N); drums = np.zeros(N)
for b in range(TAKTE):
    i = b % 4; t0 = b * BAR
    add(keys, t0, rhodes(akkorde[i], BAR * 0.98))
    for start, laenge, m in melodie[i]:
        if b == 0 and start < 4: continue
        add(lead, pos(b, start * 2), glocke(m, S16 * 2 * laenge * 1.4))
    if b >= 0:
        # Boom-Bap: Kick auf 1, "2-und-a", 3-und; Snare auf 2 und 4
        for s in (0, 7, 10):
            add(drums, pos(b, s), kick())
            add(bs, pos(b, s), bass808(wurzel[i] + 12 * 0, S16 * (7 if s == 0 else 3 if s == 7 else 6)))
        for s in (4, 12):
            add(drums, pos(b, s), snare())
        for s in range(0, 16, 2):
            add(drums, pos(b, s), hat(1.0 if s % 4 == 0 else 0.7))
        if b % 2 == 0:  # Trap-artige Hi-Hat-Rolle am Taktende
            for k in range(6):
                add(drums, t0 + 14 * S16 + k * S16 / 3, hat(0.5 + k * 0.08))
        else:
            for s in (13, 15):
                add(drums, pos(b, s), hat(0.45))
    if b == TAKTE - 1:  # Snare-Wirbel als Aufbau zum Outro
        for k in range(8):
            add(drums, t0 + 3 * BEAT + k * S16 / 2, snare() * (0.2 + k * 0.07))

# Outro bei grow-rechner.com
T = TAKTE * BAR
add(drums, T, kick() * 1.3); add(drums, T, becken()); add(drums, T, snare() * 0.8)
add(bs, T, bass808(36, DAUER - T) * 1.1)
add(keys, T, rhodes([48, 55, 60, 64, 67, 71], DAUER - T) * 1.2)
add(lead, T, glocke(84, 2.0)); add(lead, T, glocke(79, 2.0) * 0.6)

keys = filt(keys, 2600)
bs = filt(bs, 400)
lead = filt(lead, 5000)
mix = keys * 0.45 + lead * 0.28 + bs * 0.55 + drums * 0.5
mix *= np.clip(t_all / 0.02, 0, 1) * np.clip((DAUER - t_all) / 0.8, 0, 1)
mix /= np.max(np.abs(mix)) * 1.5

stereo = np.stack([mix, mix], axis=1)
with wave.open("story/musik-reel.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype("<i2").tobytes())
print("ok, BPM", round(60 / BEAT, 1))
