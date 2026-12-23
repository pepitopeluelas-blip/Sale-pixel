#!/usr/bin/env bash
# Arma los 4 reels con voz (ElevenLabs, Arturo, acelerada 10%), música con ducking y efectos.
# Uso: bash construir.sh <carpeta_temporal>
set -euo pipefail
cd "$(dirname "$0")"; T=${1:?carpeta temporal}; H=../herramientas; mkdir -p "$T"
build() { # nombre segundos cambios_escena efectos
  local n=$1 s=$2
  rm -rf "$T/f_$n"; node $H/render.js "$PWD/$n.html" "$s" full "$T/f_$n" >/dev/null
  python3 $H/musica.py "$T/m_$n.wav" "$s" "$3" >/dev/null
  python3 $H/sonidos.py "$T/s_$n.wav" "$s" "$4" >/dev/null
  ffmpeg -y -loglevel error -i "audio/voz-$n.mp3" -af "atempo=1.1,adelay=100|100,aresample=44100" -ac 1 "$T/v_$n.wav"
  ffmpeg -y -loglevel error -framerate 30 -i "$T/f_$n/f%04d.jpg" -i "$T/m_$n.wav" -i "$T/v_$n.wav" -i "$T/s_$n.wav" -filter_complex \
   "[2:a]aresample=44100,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=1.5,asplit=2[v][sc];[1:a]aresample=44100,volume=0.5[m];[m][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[md];[3:a]aresample=44100,volume=0.45[fx];[md][v][fx]amix=inputs=3:normalize=0,afade=t=out:st=$(echo "$s-1.5"|bc):d=1.5,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]" \
   -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -t "$s" -movflags +faststart "$n.mp4"
  echo "listo $n"
}
build pov-whatsapp 23 '[3.52,5.77,7.81,9.99,12.1,15.88]' \
 '[["pop",1.99],["whoosh",3.42],["pop",4.46],["pop",6.79],["pop",8.83],["whoosh",9.89],["whoosh",12.0],["envio",13.52],["envio",14.0],["envio",14.5],["ding",15.92]]'
build google 25.5 '[4.61,7.45,10.32,12.61,18.28]' \
 '[["pop",3.05],["whoosh",4.51],["teclas",5.0,0.8],["teclas",6.35,0.6],["pop",7.45],["pop",7.7],["pop",7.95],["pop",9.12],["whoosh",10.22],["whoosh",12.51],["pop",15.3],["pop",15.95],["pop",16.65],["pop",17.4],["ding",18.32]]'
build errores-facebook 26.4 '[3.95,7.08,9.8,14.28,19.34]' \
 '[["pop",1.92],["whoosh",3.85],["pop",5.05],["pop",5.77],["whoosh",6.98],["pop",8.25],["whoosh",9.7],["pop",12.5],["whoosh",14.18],["pop",15.9],["pop",16.7],["pop",17.6],["ding",19.38]]'
build punto-venta 26.4 '[4.75,7.52,10.72,14.57,19.15]' \
 '[["pop",3.52],["whoosh",4.65],["whoosh",7.42],["pop",9.6],["whoosh",10.62],["pop",12.68],["whoosh",14.47],["pop",15.4],["pop",16.7],["pop",17.85],["ding",19.19]]'
