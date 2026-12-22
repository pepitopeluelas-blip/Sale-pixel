#!/usr/bin/env bash
# Arma los 3 reels con voz (ElevenLabs, Arturo, acelerada 10%), música con ducking y efectos.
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
build santa 28.5 '[5.41,8.54,17.55,20.46,21.77]' \
 '[["pop",3.98],["whoosh",5.3],["whoosh",8.45],["pop",10.8],["pop",12.3],["pop",14.2],["pop",16.1],["whoosh",17.45],["pop",19.55],["whoosh",20.36],["ding",21.8]]'
build tipos 30.5 '[5.99,8.46,12.72,15.41,19.7,23.85]' \
 '[["pop",3.66],["whoosh",5.9],["pop",7.4],["pop",7.8],["whoosh",8.37],["pop",9.6],["pop",11.25],["whoosh",12.63],["pop",13.5],["whoosh",15.32],["pop",16.85],["pop",17.5],["pop",18.1],["whoosh",19.6],["pop",20.2],["envio",21.6],["ding",23.9]]'
build semaforo 27.5 '[4.61,7.95,12.75,16.17,18.5,20.86]' \
 '[["whoosh",4.5],["ding",4.65],["ding",7.98],["ding",12.78],["whoosh",16.08],["whoosh",18.4],["ding",20.9]]'
