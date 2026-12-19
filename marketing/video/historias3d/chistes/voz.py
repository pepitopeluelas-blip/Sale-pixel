# Narración local (piper) + línea de tiempo palabra por palabra para motor.js
# uso: python3 voz.py guion.json salida_prefijo
import json,sys,subprocess as sp,wave,numpy as np,re
V='/tmp/claude-0/-home-user-Sale-pixel/c02b14b9-6193-5781-9d9e-a0edd98713ba/scratchpad/voices/es_MX-claude-high.onnx'
G=json.load(open(sys.argv[1])); out=sys.argv[2]; tmp='/tmp/claude-0/-home-user-Sale-pixel/c02b14b9-6193-5781-9d9e-a0edd98713ba/scratchpad/chv'
import os; os.makedirs(tmp,exist_ok=True)
SR=22050; track=[]; TL=[]; LN=[]; t=0.5; track.append(np.zeros(int(.5*SR)))
for i,line in enumerate(G['lineas']):
    txt=line['t']; say=txt.replace('…',',')
    sp.run(['piper','-m',V,'-f',f'{tmp}/l{i}.wav','--length-scale',str(G.get('ls',.9)),'--sentence-silence','0.1'],input=say.encode(),check=True,capture_output=True)
    w=wave.open(f'{tmp}/l{i}.wav'); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; w.close()
    env=np.convolve(np.abs(a),np.ones(200)/200,'same'); idx=np.where(env>.01)[0]; a=a[max(0,idx[0]-300):idx[-1]+600]
    d=len(a)/SR; words=txt.split(); L=sum(len(x)+1 for x in words); c=0; ws=[]
    for x in words:
        a0=t+d*c/L; c+=len(x)+1; ws.append([x,round(a0,3),round(t+d*c/L-.02,3)])
    TL.append({'s':'N','a':round(t,3),'b':round(t+d,3),'w':ws}); LN.append([round(t,3),round(t+d,3)])
    track.append(a); gap=line.get('p',.35); track.append(np.zeros(int(gap*SR))); t+=d+gap
y=np.concatenate(track); y=y/np.abs(y).max()*.95
w=wave.open(out+'-voz.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
open(out+'-timeline.js','w').write('window.TL='+json.dumps(TL,ensure_ascii=False)+';window.LN='+json.dumps(LN)+';const TT='+str(round(t,2))+';\n')
print('total',round(t,2)); [print(i,l) for i,l in enumerate(LN)]
