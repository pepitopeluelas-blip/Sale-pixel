#!/usr/bin/env python3
"""Cambia el cierre de una voz: corta la voz en el silencio más cercano a <corte_aprox> (s)
y le pega otro audio (p. ej. el número de WhatsApp correcto, herramientas/cierre-whatsapp-55-6780-7245.mp3).
Uso: python3 cambiar_cierre.py voz.mp3 <corte_aprox> cierre.mp3 salida.mp3
Imprime el segundo exacto del corte (en el audio original) y la duración final."""
import subprocess, sys, numpy as np
SR = 44100
def load(p):
    raw = subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-ac','1','-ar',str(SR),'-f','s16le','-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
voz, aprox, cola, out = load(sys.argv[1]), float(sys.argv[2]), load(sys.argv[3]), sys.argv[4]
w = int(0.01*SR); best, bt = 1e9, aprox
for t in np.arange(aprox-0.12, aprox+0.12, 0.005):
    i = int(t*SR); e = float(np.sqrt(np.mean(voz[i:i+w]**2)))
    if e < best: best, bt = e, t + 0.005
cut = voz[:int(bt*SR)].copy(); f = int(0.015*SR); cut[-f:] *= np.linspace(1, 0, f)
k = np.argmax(np.abs(cola) > 0.01); cola = cola[max(0, k-int(0.03*SR)):]
mix = np.concatenate([cut, np.zeros(int(0.12*SR), np.float32), cola])
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','128k',out], input=mix.tobytes(), check=True)
print(f'corte en {bt:.3f}s (energía {best:.4f}); duración final {len(mix)/SR:.2f}s')
