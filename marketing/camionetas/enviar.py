"""Envío de correos de camionetas 1.5 t desde contacto@ (Hostinger Mail API).
Uso:
  python3 enviar.py TOKEN ESTADO.json rebotes            # marca rebotes y respuestas
  python3 enviar.py TOKEN ESTADO.json nuevos LISTA.json  # primer correo a los que no estén en ESTADO
  python3 enviar.py TOKEN ESTADO.json tabla CONTACTADAS.md   # regenera la tabla
  python3 enviar.py TOKEN ESTADO.json seguimiento [DIAS] # 1 seguimiento a quien no respondió (default 1 día)
LISTA.json: [[empresa, correo, zona], ...]. El token NUNCA va en el repo.
"""
import json, sys, time, re, datetime, html as H, urllib.request, urllib.error
M = 'ACfc92b389d2ff58212aa01416069c'
API = f'https://api.mail.hostinger.com/api/v1/mailboxes/{M}'
FIRMA = '''Saludos cordiales,
Safe Pixel
Llamadas: 55 6780 7245
WhatsApp (solo mensajes): 55 7401 7001 (wa.me/525574017001)
contacto@safepixels.com.mx | safepixels.com.mx'''
ASUNTO = 'Proveedor de transporte: 4 camionetas 1.5 t caja seca con operador'
PRIMERO = '''Buen día, equipo de {emp}:

Me presento: le escribimos de Safe Pixel, empresa de Tultitlán, Estado de México. Contamos con una flotilla de 4 camionetas de 1.5 toneladas con caja seca y nos gustaría trabajar con ustedes como proveedor de transporte.

Lo que ofrecemos:
- 4 camionetas de 1.5 t con caja seca, disponibles para rutas dedicadas, repartos o servicios por viaje.
- Operadores propios con licencia.
- GPS en todas las unidades para monitoreo de sus entregas.
- Facturación (CFDI).
- Servicio local en el Valle de México y viajes foráneos{zona}.

¿Podrían indicarnos con quién platicar o cuál es su proceso de alta de proveedores? Con gusto les enviamos nuestra documentación y agendamos una llamada o visita.

Quedamos atentos.

''' + FIRMA
SEGUIMIENTO = '''Buen día, equipo de {emp}:

Les escribimos para dar seguimiento a nuestro correo anterior. Somos Safe Pixel, de Tultitlán, Edo. Méx., y ponemos a su disposición 4 camionetas de 1.5 t con caja seca, con operadores propios con licencia, GPS y factura (CFDI), para servicio local y foráneo.

Si actualmente buscan transportistas o tienen un proceso de alta de proveedores, nos encantaría participar. Si no es el área correcta, les agradeceríamos mucho que nos indiquen a quién dirigirnos.

''' + FIRMA

def req(tok, path, data=None, method='GET'):
    r = urllib.request.Request(API + path, data=json.dumps(data).encode() if data else None, method=method,
        headers={'Authorization': 'Bearer ' + tok, 'Accept': 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'curl/8.5.0'})
    try:
        with urllib.request.urlopen(r, timeout=60) as x:
            b = x.read(); return x.status, (json.loads(b) if b.strip().startswith(b'{') else b.decode(errors='ignore'))
    except urllib.error.HTTPError as e:
        return e.code, e.read()[:300]

def a_html(t):
    out = []
    for blk in t.strip().split('\n\n'):
        ls = blk.split('\n')
        if ls[0].startswith('Lo que ofrecemos'):
            out.append('<p><b>' + H.escape(ls[0]) + '</b></p><ul>' + ''.join('<li>' + H.escape(l[2:]) + '</li>' for l in ls[1:]) + '</ul>')
        else:
            out.append('<p>' + '<br>'.join(H.escape(l) for l in ls) + '</p>')
    return '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222">' + ''.join(out) + '</div>'

def enviar(tok, to, asunto, texto):
    for _ in range(3):
        c = _enviar(tok, to, asunto, texto)
        if c != 429: return c
        time.sleep(90)
    return c

def _enviar(tok, to, asunto, texto):
    return req(tok, '/send', {'to': [to], 'subject': asunto, 'text': texto, 'html': a_html(texto), 'displayName': 'Safe Pixel'}, 'POST')[0]

hoy = lambda: datetime.date.today().isoformat()

def main():
    tok = open(sys.argv[1]).read().strip(); ef = sys.argv[2]; cmd = sys.argv[3]
    try: est = json.load(open(ef))
    except FileNotFoundError: est = {}
    if cmd == 'nuevos':
        for emp, to, zona in json.load(open(sys.argv[4])):
            to = to.lower()
            if to in est: print('ya', emp, to); continue
            z = f', incluyendo rutas hacia y desde {zona}' if zona and zona not in ('CDMX', 'Edomex') else ''
            c = enviar(tok, to, ASUNTO, PRIMERO.format(emp=emp, zona=z))
            est[to] = {'empresa': emp, 'zona': zona, 'enviado': hoy() if c in (200, 202, 204) else None, 'estado': 'enviado' if c in (200, 202, 204) else f'error {c}'}
            print(c, emp, to, flush=True); json.dump(est, open(ef, 'w'), ensure_ascii=False, indent=1); time.sleep(8)
    elif cmd == 'seguimiento':
        dias = int(sys.argv[4]) if len(sys.argv) > 4 else 1
        lim = (datetime.date.today() - datetime.timedelta(days=dias)).isoformat()
        for to, e in est.items():
            if e['estado'] == 'enviado' and e.get('enviado') and e['enviado'] <= lim and not e.get('seguimiento'):
                c = enviar(tok, to, 'Seguimiento: ' + ASUNTO, SEGUIMIENTO.format(emp=e['empresa']))
                if c in (200, 202, 204): e['seguimiento'] = hoy()
                print(c, 'seguimiento', e['empresa'], to, flush=True); json.dump(est, open(ef, 'w'), ensure_ascii=False, indent=1); time.sleep(8)
    elif cmd == 'rebotes':
        c, d = req(tok, '/folders/INBOX/messages?limit=25')
        GEN = {'gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.mx', 'live.com', 'icloud.com', 'prodigy.net.mx'}
        doms = {to.split('@')[1]: to for to in est if to.split('@')[1] not in GEN}
        doms.update({to: to for to in est})
        for m in d.get('data', []):
            f = m['from']['address'].lower(); subj = m.get('subject') or ''
            if re.search(r'mailer-daemon|postmaster', f) or re.search(r'Undeliver|Delivery Status|Returned to Sender', subj, re.I):
                c2, src = req(tok, f"/folders/INBOX/messages/{m['uid']}/source")
                src = src.decode('utf-8', 'replace') if isinstance(src, bytes) else (src if isinstance(src, str) else json.dumps(src))
                for to in est:
                    if to in src.lower() and est[to]['estado'] == 'enviado':
                        est[to]['estado'] = 'rebotó'; print('REBOTE', est[to]['empresa'], to)
            elif (doms.get(f) or doms.get(f.split('@')[-1])) and est[doms.get(f) or doms[f.split('@')[-1]]]['estado'] == 'enviado':
                to = doms.get(f) or doms[f.split('@')[-1]]; est[to]['estado'] = 'respondió'; print('RESPUESTA', est[to]['empresa'], f, subj)
        json.dump(est, open(ef, 'w'), ensure_ascii=False, indent=1)
    elif cmd == 'tabla':
        t = '# Camionetas 1.5 t: empresas contactadas\n\nCorreos enviados desde contacto@safepixels.com.mx (remitente "Safe Pixel") con `enviar.py`.\nFuente: correos públicos de directorios (dirind.com) y sitios web de las empresas.\nLlamadas: 55 6780 7245 · WhatsApp (solo mensajes): 55 7401 7001.\n\n| # | Empresa | Zona | Correo | 1er correo | Seguimiento | Estado |\n|---|---|---|---|---|---|---|\n'
        for i, (to, e) in enumerate(sorted(est.items(), key=lambda x: (x[1].get('enviado') or '', x[1]['empresa'])), 1):
            t += f"| {i} | {e['empresa']} | {e['zona']} | {to} | {e.get('enviado') or '—'} | {e.get('seguimiento') or '—'} | {e['estado']} |\n"
        open(sys.argv[4], 'w').write(t)
    for k in ('enviado', 'rebotó', 'respondió'):
        print(k, sum(1 for e in est.values() if e['estado'] == k))

if __name__ == '__main__':
    main()
