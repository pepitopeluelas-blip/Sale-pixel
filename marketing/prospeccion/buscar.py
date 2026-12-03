#!/usr/bin/env python3
"""
Buscador de prospectos de Safe Pixel con OpenStreetMap (Overpass API: libre y legal; no usa Google Maps).
Busca negocios con nombre alrededor de varios municipios y guarda prospectos.csv con:
nombre, giro, telefono, email, web, direccion, municipio, lat, lon, osm, oportunidad.

Uso: python3 buscar.py [radio_metros]   (por defecto 4000)
"""
import csv, json, sys, time, urllib.request, urllib.parse, os

CENTROS = {
    "Tultitlán": (19.6450, -99.1690),
    "Coacalco": (19.6280, -99.1100),
    "Cuautitlán Izcalli": (19.6470, -99.2110),
    "Cuautitlán": (19.6710, -99.1790),
    "Tultepec": (19.6850, -99.1280),
    "Tlalnepantla": (19.5400, -99.1950),
}
RADIO = int(sys.argv[1]) if len(sys.argv) > 1 else 4000
URL = os.environ.get("OVERPASS_URL", "https://overpass.kumi.systems/api/interpreter")

# Giros que suelen necesitar página, menú digital, chatbot o punto de venta
FILTROS = [
    'nwr["amenity"~"restaurant|fast_food|cafe|bar|ice_cream|dentist|doctors|clinic|veterinary|driving_school|car_rental|fuel"]["name"]',
    'nwr["shop"]["name"]',
    'nwr["office"~"company|logistics|transport|estate_agent|insurance|lawyer|accountant|travel_agent"]["name"]',
    'nwr["craft"]["name"]',
    'nwr["healthcare"]["name"]',
    'nwr["leisure"~"fitness_centre|sports_centre"]["name"]',
    'nwr["tourism"~"hotel|motel|guest_house"]["name"]',
]

def consulta(lat, lon):
    # Una consulta pequeña por tipo de negocio (las consultas grandes se cortan por tiempo)
    res = []
    for f in FILTROS:
        q = f"[out:json][timeout:40];{f}(around:{RADIO},{lat},{lon});out center tags;"
        url = URL + "?" + urllib.parse.urlencode({"data": q})
        for intento in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "prospeccion-local/1.0"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    res += json.load(r)["elements"]
                break
            except Exception as e:
                print(f"  reintento {intento+1}: {e}", file=sys.stderr); time.sleep(5)
        time.sleep(1)
    return res

def giro(t):
    for k in ("amenity", "shop", "office", "craft", "healthcare", "leisure", "tourism"):
        if k in t:
            return f"{k}:{t[k]}"
    return ""

def main():
    vistos, filas = set(), []
    for muni, (lat, lon) in CENTROS.items():
        try:
            els = consulta(lat, lon)
        except Exception as e:
            print(f"{muni}: error {e}", file=sys.stderr); continue
        for e in els:
            oid = f"{e['type']}/{e['id']}"
            if oid in vistos:
                continue
            vistos.add(oid)
            t = e.get("tags", {})
            web = t.get("website") or t.get("contact:website") or t.get("url") or ""
            email = t.get("email") or t.get("contact:email") or ""
            tel = t.get("phone") or t.get("contact:phone") or t.get("contact:mobile") or ""
            c = e.get("center") or {"lat": e.get("lat"), "lon": e.get("lon")}
            dirc = " ".join(x for x in [t.get("addr:street", ""), t.get("addr:housenumber", ""), t.get("addr:suburb", "")] if x)
            if web and ("facebook.com" in web or "instagram.com" in web):
                oport = "solo_redes"
            elif web:
                oport = "con_web"
            else:
                oport = "sin_web"
            filas.append({"nombre": t.get("name", ""), "giro": giro(t), "telefono": tel, "email": email, "web": web,
                          "direccion": dirc, "municipio": muni, "lat": c.get("lat"), "lon": c.get("lon"),
                          "osm": oid, "oportunidad": oport})
        print(f"{muni}: {len(els)} resultados", file=sys.stderr)
        time.sleep(2)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "prospectos.csv")
    with open(out, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(filas[0].keys()) if filas else ["nombre"])
        w.writeheader(); w.writerows(filas)
    print(out, len(filas))

if __name__ == "__main__":
    main()
