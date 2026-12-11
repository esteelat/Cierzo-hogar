"""Sitúa las ofertas simuladas y los pisos de la cartera simulada en calles reales.
Cada punto es un portal real del callejero municipal (IDEZar) desplazado unos 20-40 m
(ubicación aproximada, como hacen los portales) y se comprueba que cae en su código postal."""
import json, random, unicodedata, math
from geo_calles import V, P, POL, calles, nombre, por_cp
from shapely.geometry import Point
random.seed(2026)
M = json.load(open('/home/claude/app/datos-mercado.json'))
DIST_CP = {}
for z in M['zonas']:
    if z.get('dist'): DIST_CP.setdefault(z['dist'], []).append(z['cp'])
DIST_CP["Miraflores · San José"] = ["50013", "50007"]
def norm(t):
    t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    for p in ("calle de la ", "calle del ", "calle de ", "calle ", "avenida de la ", "avenida del ", "avenida de ", "avenida ", "paseo de la ", "paseo del ", "paseo de ", "paseo ", "via ", "vía "):
        if t.startswith(p): return t[len(p):]
    return t
IDX = {}
for cv, v in V.items(): IDX.setdefault(norm(v['nombrePublico']), []).append(cv)
def bonito(cv):
    v = V[cv]; n = nombre(v) or v['nombrePublico'].title()
    n = n.replace(" Ii", " II").replace(" Iii", " III").replace(" Xiii", " XIII")
    fix = {"Calle Coso": "Calle del Coso", "Calle Mayor": "Calle Mayor"}
    if n in fix: return fix[n]
    t, _, rest = n.partition(" ")
    if rest.startswith(("de ", "del ", "Mayor")): return n
    if rest.startswith("la ") or rest.startswith("las ") or rest.startswith("los "): return f"{t} de {rest}"
    if rest.startswith("el "): return f"{t} del {rest[3:]}"
    return f"{t} de {rest}"
def cp_de(lat, lon):
    pt = Point(lon, lat)
    for cp, g in POL.items():
        if g.contains(pt): return cp
def punto(portales, cp):
    for _ in range(30):
        la, lo = random.choice(portales)
        a = random.uniform(0, 2 * math.pi); r = random.uniform(0.00018, 0.00035)
        la2, lo2 = round(la + r * math.sin(a), 5), round(lo + r * math.cos(a) / 0.747, 5)
        if cp_de(la2, lo2) == cp: return la2, lo2
    la, lo = random.choice(portales); return round(la, 5), round(lo, 5)
def situar_oferta(o):
    cps = DIST_CP[o['distrito']]
    for cv in IDX.get(norm(o['direccion']), []):
        for cp in cps:
            pts = por_cp.get(cp, {}).get(cv, [])
            if len(pts) >= 3:
                la, lo = punto(pts, cp); return bonito(cv), cp, la, lo, "calle original"
    cp = random.choice(cps); c = random.choice(calles(cp, 15))
    la, lo = punto(c['portales'], cp); return bonito(c['via']), cp, la, lo, "calle del distrito"
if __name__ == '__main__':
    S = json.load(open('/home/claude/gen/ofertas-sim.json'))
    for o in S['ofertas']:
        antes = o['direccion']
        o['direccion'], o['cp'], o['lat'], o['lon'], how = situar_oferta(o)
        assert cp_de(o['lat'], o['lon']) == o['cp']
        print(o['id'], o['distrito'][:16].ljust(16), antes[:30].ljust(30), '->', o['direccion'], o['cp'], how)
    json.dump(S, open('/home/claude/gen/ofertas-sim.json', 'w'), ensure_ascii=False, indent=1)
    CA = json.load(open('/home/claude/app/datos-cartera.json'))
    for c in CA['inmuebles']:
        L = calles(c['cp'], 10)
        k = random.choice(L[1:8] if len(L) > 3 else L)
        c['calle'] = bonito(k['via']); c['lat'], c['lon'] = punto(k['portales'], c['cp'])
        assert cp_de(c['lat'], c['lon']) == c['cp']
        print(c['id'], c['cp'], c['calle'])
    json.dump(CA, open('/home/claude/app/datos-cartera.json', 'w'), ensure_ascii=False, indent=1)
