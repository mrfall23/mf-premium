"""Bande-son de la pub : « Jingle Bells » (J. L. Pierpont, 1857, domaine public),
synthétisé ici de zéro (clochettes, basse, grelots, percussions) + bruitages calés
sur le montage. Sortie : music.wav (44,1 kHz, stéréo)."""
import numpy as np, wave, sys

SR = 44100
BPM = 150
BEAT = 60 / BPM            # 0,4 s — même tempo que l'animation
DUR = 27.0
N = int(SR * DUR)
L = np.zeros(N); Rr = np.zeros(N)
rng = np.random.default_rng(3)

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * l * 1.414
    Rr[i:i + len(sig)] += sig * gain * r * 1.414

def tvec(d): return np.arange(int(d * SR)) / SR
NOTE = {n: 440 * 2 ** ((m - 69) / 12) for n, m in {
    'C3': 48, 'D3': 50, 'E3': 52, 'F3': 53, 'G3': 55, 'A3': 57, 'B3': 59,
    'C4': 60, 'D4': 62, 'E4': 64, 'F4': 65, 'F#4': 66, 'G4': 67, 'A4': 69, 'B4': 71,
    'C5': 72, 'D5': 74, 'E5': 76, 'F5': 77, 'G5': 79, 'A5': 81, 'C6': 84}.items()}

def bell(f, d=1.6):
    t = tvec(d)
    s = (np.sin(2*np.pi*f*t) * np.exp(-t*3.2)
         + .55*np.sin(2*np.pi*2*f*t) * np.exp(-t*5)
         + .35*np.sin(2*np.pi*2.76*f*t) * np.exp(-t*8)
         + .18*np.sin(2*np.pi*5.4*f*t) * np.exp(-t*14))
    s *= np.minimum(1, t / .003)
    return s

def pluck_bass(f, d):
    t = tvec(d)
    s = np.sin(2*np.pi*f*t) + .3*np.sin(2*np.pi*2*f*t) + .12*np.sign(np.sin(2*np.pi*f*t))
    return s * np.exp(-t*2.2) * np.minimum(1, t/.005)

def pad(freqs, d):
    t = tvec(d)
    s = sum(np.sin(2*np.pi*f*t) + .25*np.sin(2*np.pi*2*f*t + .3) for f in freqs) / len(freqs)
    env = np.minimum(1, t/.25) * np.minimum(1, (d - t)/.3)
    return s * env

def kick():
    t = tvec(.35); f = 50 + 90*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*9)

def snap():
    t = tvec(.18); n = rng.standard_normal(len(t)); n = np.diff(n, prepend=0)
    return n * np.exp(-t*28) * .5 + np.sin(2*np.pi*190*t)*np.exp(-t*30)*.4

def sleigh(acc=1.0):
    t = tvec(.12); n = rng.standard_normal(len(t))
    n = np.diff(np.diff(n, prepend=0), prepend=0)  # passe-haut
    jingle = sum(np.sin(2*np.pi*f*t) for f in (5200, 6600, 7900, 9400)) * .25
    return (n*.35 + jingle) * np.exp(-t*35) * acc

def whoosh(d=.55):
    t = tvec(d); n = rng.standard_normal(len(t))
    # bruit filtré dont la brillance monte puis redescend
    env = np.sin(np.pi * t / d) ** 2
    out = np.zeros_like(n); y = 0
    a = .02 + .5 * env
    for i in range(len(n)): y += a[i] * (n[i] - y); out[i] = y
    return out * env * 1.4

def impact():
    t = tvec(1.2); f = 40 + 120*np.exp(-t*18)
    boom = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*3.5)
    n = rng.standard_normal(len(t)) * np.exp(-t*20) * .5
    return boom + n

def chime():
    return sum(bell(NOTE[n], 2.0) * .6 for n in ('C6', 'G5', 'E5')) / 2

# ── Mélodie (refrain), en temps ──
mel = [('E5',1),('E5',1),('E5',2), ('E5',1),('E5',1),('E5',2), ('E5',1),('G5',1),('C5',1.5),('D5',.5), ('E5',4),
       ('F5',1),('F5',1),('F5',1.5),('F5',.5), ('F5',1),('E5',1),('E5',1),('E5',.5),('E5',.5), ('E5',1),('D5',1),('D5',1),('E5',1), ('D5',2),('G5',2)]
mel2 = mel[:11] + [('F5',1),('F5',1),('F5',1.5),('F5',.5), ('F5',1),('E5',1),('E5',1),('E5',.5),('E5',.5), ('G5',1),('G5',1),('F5',1),('D5',1), ('C5',4)]
t = 0.0
for n, d in mel + mel2:
    add(bell(NOTE[n], max(1.2, d*BEAT*2.5)), t, .32, .1)
    add(bell(NOTE[n]*2, .6), t, .05, -.3)       # éclat à l'octave
    t += d * BEAT
TOTAL = t  # 64 temps = 25,6 s

CH = {'C': ['C3','C4','E4','G4'], 'F': ['F3','C4','F4','A4'], 'G': ['G3','D4','G4','B4'],
      'D7': ['D3','C4','F#4','A4'], 'G7': ['G3','D4','F4','B4']}
prog = ['C','C','C','C', 'F','C','D7','G', 'C','C','C','C', 'F','C','G7','C']
for b, c in enumerate(prog):
    t0 = b * 4 * BEAT
    root, *up = CH[c]
    add(pad([NOTE[x] for x in up], 4*BEAT + .3), t0, .07)
    for k in (0, 2):
        add(pluck_bass(NOTE[root], 2*BEAT), t0 + k*BEAT, .30)
    # petit motif de basse sur le 4e temps
    add(pluck_bass(NOTE[root]*1.5, BEAT), t0 + 3.5*BEAT, .12)

beats = int(TOTAL / BEAT)
for k in range(beats):
    tb = k * BEAT
    if tb >= 1.6:   # la rythmique entre après l'intro
        if k % 2 == 0: add(kick(), tb, .55)
        else: add(snap(), tb, .22, .15)
    for h in (0, .5):
        add(sleigh(1.0 if h == 0 and k % 2 else .55), tb + h*BEAT, .085, -.25 + .5*(k % 2))

# ── Bruitages calés sur le montage ──
for tw in (3.0, 6.2, 12.45, 17.3, 20.6): add(whoosh(), tw, .22, 0)
for ti, g in ((6.55, .45), (7.0, .45), (7.75, .45), (8.1, .75)): add(impact(), ti, g)
add(chime(), 5.25, .25)
add(chime(), 22.0, .18)
# accord final qui résonne
for n in ('C4','E4','G4','C5','E5','G5','C6'): add(bell(NOTE[n], 3.0), TOTAL, .14)

# ── Réverbération légère (peignes + passe-tout) ──
def reverb(x):
    out = np.zeros_like(x)
    for dly, g in ((1557, .78), (1617, .77), (1491, .79), (1422, .8)):
        y = np.copy(x)
        for i in range(dly, len(x), dly):  # bloc par bloc (rapide)
            y[i:i+dly] += g * y[i-dly:i][:len(y[i:i+dly])]
        out += y
    return out / 4
wet = .22
L2 = L*(1-wet) + reverb(L)*wet; R2 = Rr*(1-wet) + reverb(Rr)*wet
st = np.stack([L2, R2], 1)
fade = np.ones(N); fl = int(1.0*SR); fade[-fl:] = np.linspace(1, 0, fl)
st *= fade[:, None]
st /= np.max(np.abs(st)) * 1.12
pcm = (np.tanh(st * 1.2) / np.tanh(1.2) * 32000).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', TOTAL)
