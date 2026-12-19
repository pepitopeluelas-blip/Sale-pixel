#!/usr/bin/env python3
"""
Efectos de sonido sintetizados (sin derechos de autor) para videos sin voz.
Uso: python3 sonidos.py salida.wav <segundos> '[["pop",2.4],["envio",6.6],["teclas",3.2,0.9],["ding",16.4],["whoosh",20.2]]'
Tipos: pop (mensaje recibido), envio (mensaje enviado), teclas (escribiendo, con duración), ding, whoosh.
"""
import json, sys, wave
import numpy as np

SR = 44100

def env(n, a=0.005, r=0.08):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.exp(-t / r)
    return e

def pop(f0=880):
    n = int(SR * .18); t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.exp(-t * 40))
    return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .05)

def envio():
    return pop(1250) * .8

def ding():
    n = int(SR * .9); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) * w for f, w in [(1318, .5), (1976, .25), (2637, .12)])
    return 0.45 * s * env(n, .002, .35)

def teclas(dur):
    n = int(SR * dur); out = np.zeros(n); rng = np.random.default_rng(7)
    k = 0
    while k < n - 2000:
        cl = rng.normal(0, 1, 600) * env(600, .0005, .006) * 0.18
        out[k:k + 600] += cl
        k += int(SR * rng.uniform(.07, .14))
    return out

def whoosh():
    n = int(SR * .6); rng = np.random.default_rng(3)
    no = rng.normal(0, 1, n); t = np.arange(n) / n
    shape = np.sin(np.pi * t) ** 2
    lp = np.convolve(no, np.ones(30) / 30, mode='same')
    return 0.35 * lp * shape

def main():
    out_f, dur, ev = sys.argv[1], float(sys.argv[2]), json.loads(sys.argv[3])
    buf = np.zeros(int(SR * dur) + SR)
    for e in ev:
        kind, at = e[0], float(e[1])
        s = {'pop': pop, 'envio': envio, 'ding': ding, 'whoosh': whoosh}[kind]() if kind != 'teclas' else teclas(float(e[2]))
        i = int(at * SR); buf[i:i + len(s)] += s[:len(buf) - i]
    buf = buf[:int(SR * dur)]
    buf = np.clip(buf, -1, 1)
    st = np.repeat((buf * 32767).astype(np.int16)[:, None], 2, axis=1)
    with wave.open(out_f, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
    print('ok', out_f)

if __name__ == '__main__':
    main()
