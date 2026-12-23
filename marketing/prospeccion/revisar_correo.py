#!/usr/bin/env python3
"""
Jarvis · Revisa el buzón contacto@safepixels.com.mx (Hostinger Mail API) y muestra lo NUEVO
desde la última revisión: prospectos del formulario (con enlace de WhatsApp) y correos de personas.

Uso: python3 revisar_correo.py <archivo_token> <archivo_estado>
- El token NO va en el repositorio: se guarda en un archivo privado de la sesión.
- El estado guarda el último uid visto por carpeta; sin estado, muestra lo de las últimas 26 horas.
"""
import json, os, re, sys, urllib.request, datetime

MBOX = "ACfc92b389d2ff58212aa01416069c"
BASE = f"https://api.mail.hostinger.com/api/v1/mailboxes/{MBOX}/folders"
CARPETAS = ["INBOX", "INBOX.Junk"]

def api(tok, path):
    req = urllib.request.Request(f"{BASE}/{path}", headers={"Authorization": f"Bearer {tok}", "User-Agent": "curl/8.5.0", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)["data"]

def wa(tel):
    d = re.sub(r"\D", "", tel or "")
    if len(d) == 10: d = "52" + d
    return f"https://wa.me/{d}" if len(d) >= 12 else ""

def main():
    tok = open(sys.argv[1]).read().strip()
    est_f = sys.argv[2]
    est = json.load(open(est_f)) if os.path.exists(est_f) else {}
    primera = not est
    nuevos = []
    for c in CARPETAS:
        msgs = api(tok, f"{c}/messages")
        ultimo = est.get(c, 0)
        for m in sorted(msgs, key=lambda x: x["uid"]):
            reciente = datetime.datetime.fromisoformat(m["date"].replace("Z", "+00:00")) > datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=26)
            if (m["uid"] > ultimo and not primera) or (primera and reciente):
                txt = api(tok, f"{c}/messages/{m['uid']}/text").get("text", "")
                nuevos.append((c, m, txt))
        est[c] = max([ultimo] + [m["uid"] for m in msgs])
    json.dump(est, open(est_f, "w"))
    if primera:
        print("(Sin estado previo: muestro lo de las últimas 26 horas)")
    if not nuevos:
        print("SIN NOVEDADES"); return
    for c, m, txt in nuevos:
        de = m["from"].get("address", "")
        carpeta = "SPAM" if c.endswith("Junk") else "Entrada"
        if m["subject"].startswith("Nuevo prospecto"):
            campos = dict(re.findall(r"^(Nombre|WhatsApp|Correo|Servicio):[ \t]*(.*?)\r?$", txt, re.M))
            msj = txt.split("Mensaje:", 1)[-1].strip()[:300]
            print(f"[PROSPECTO · {carpeta}] {m['date']} · {campos.get('Nombre','')} · {campos.get('Servicio','')}")
            print(f"   WhatsApp: {campos.get('WhatsApp','')} {wa(campos.get('WhatsApp'))} · Correo: {campos.get('Correo','')}")
            print(f"   Mensaje: {msj}")
        else:
            print(f"[CORREO · {carpeta}] {m['date']} · de {m['from'].get('name','')} <{de}> · {m['subject']}")
            print("   " + txt.strip()[:500].replace("\n", "\n   "))

if __name__ == "__main__":
    main()
