# Música cómica libre de derechos (generada): pizzicato saltarín + bajo staccato + woodblock,
# golpe "épico" al inicio, whooshes en los cortes y una campanita en la promo.
# Uso: python3 musica_chiste.py salida.wav <segundos> '[cortes]' <promo_s>
import numpy as np, wave, sys, json
SR = 44100; DUR = float(sys.argv[2]); CUTS = json.loads(sys.argv[3]); PROMO = float(sys.argv[4])
t = np.arange(int(SR * DUR)) / SR; out = np.zeros_like(t); rng = np.random.default_rng(7)
def f(n): return 440 * 2 ** ((n - 69) / 12)
def put(st, sig):
    i = int(st * SR); j = min(len(out), i + len(sig))
    if i < len(out): out[i:j] += sig[:j - i]
def pluck(n, d=.22, a=.11):
    tt = np.arange(int(SR * d)) / SR; e = np.exp(-tt * 14)
    return a * e * (np.sin(2 * np.pi * f(n) * tt) + .35 * np.sin(4 * np.pi * f(n) * tt))
def bass(n, d=.18, a=.2):
    tt = np.arange(int(SR * d)) / SR; e = np.exp(-tt * 10) * np.minimum(tt / .005, 1)
    return a * e * np.sign(np.sin(2 * np.pi * f(n) * tt)) * .5
def wood(a=.12):
    tt = np.arange(int(SR * .07)) / SR; return a * np.exp(-tt * 70) * np.sin(2 * np.pi * 1250 * tt)
BPM = 132; B = 60 / BPM
# I - vi - ii - V en Do mayor, un compás (4 tiempos) por acorde
CH = [[60, 64, 67], [57, 60, 64], [62, 65, 69], [55, 59, 62]]
MEL = [[72, 76, 79, 76, 74, 72, 74, 76], [72, 69, 72, 76, 74, 72, 69, 67], [74, 77, 81, 77, 76, 74, 72, 74], [71, 74, 79, 74, 71, 67, 69, 71]]
start = 1.0; k = 0; tb = start
while tb < DUR - 1:
    bar = (k // 8) % 4; ch = CH[bar]; step = k % 8
    if step % 2 == 0: put(tb, bass(ch[0] - 24 + (7 if step == 4 else 0)))
    if step in (2, 6): put(tb, wood())
    if step % 2 == 1: put(tb, pluck(ch[(step // 2) % 3] - 12, .15, .05))
    if k // 32 % 2 == 1 or tb > PROMO: put(tb, pluck(MEL[bar][step], .2, .07))
    k += 1; tb = start + k * B / 2
# golpe épico al inicio (bombo grave + platillo)
tt = np.arange(int(SR * 2.5)) / SR
put(.05, .9 * np.exp(-tt * 3) * np.sin(2 * np.pi * (45 + 80 * np.exp(-tt * 20)) * tt))
nz = rng.standard_normal(len(tt)); put(.05, .18 * np.exp(-tt * 2.2) * np.diff(np.concatenate([[0], nz])))
# whoosh en cortes
for c in CUTS:
    n = int(SR * .7); nz = np.convolve(rng.standard_normal(n), np.ones(25) / 25, 'same'); e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    put(c - .5, .45 * e * nz)
# campanita en la promo
tt = np.arange(int(SR * 1.2)) / SR
put(PROMO, .25 * np.exp(-tt * 4) * (np.sin(2 * np.pi * 1568 * tt) + .5 * np.sin(2 * np.pi * 2093 * tt)))
out *= np.minimum(t / .05, 1) * np.clip((DUR - t) / 1.5, 0, 1)
out /= np.max(np.abs(out)) * 1.1
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok')
