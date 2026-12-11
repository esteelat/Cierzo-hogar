"""Calles reales por código postal a partir de los portales del Ayuntamiento de Zaragoza
(callejero IDEZar, Ley 37/2007) y los límites postales (CNIG/CartoCiudad)."""
import json, collections
from shapely.geometry import shape, Point
from shapely.prepared import prep
V = {v['codigoVia']: v for v in json.load(open('/home/claude/ablanquez/desplazame/app/data/2026-05-13_zgzradar_callejero-vias-zaragoza.json'))}
P = json.load(open('/home/claude/ablanquez/desplazame/app/data/2026-05-13_zgzradar_callejero-portales-zaragoza.json'))
C = json.load(open('/home/claude/gen/src/zgz_cp_full.geojson'))
POL = {f['properties']['COD_POSTAL']: prep(shape(f['geometry'])) for f in C['features'] if f['properties'].get('CODIGO_INE') == 50297}
TIPO = {"CL": "Calle", "AV": "Avenida", "PS": "Paseo", "CN": "Camino", "PL": "Plaza", "RD": "Ronda", "GL": "Glorieta", "VI": "Vía", "TR": "Travesía", "PJ": "Pasaje", "CR": "Carretera"}
cp_de = {}
por_cp = collections.defaultdict(lambda: collections.defaultdict(list))
for p in P:
    pt = Point(p['coordLon'], p['coordLat'])
    for cp, g in POL.items():
        if g.contains(pt):
            por_cp[cp][p['codigoVia']].append((p['coordLat'], p['coordLon'])); break
def nombre(v):
    t = TIPO.get(v.get('tipoVia'), None)
    n = v['nombrePublico'].title().replace(" De ", " de ").replace(" Del ", " del ").replace(" La ", " la ").replace(" Las ", " las ").replace(" Los ", " los ").replace(" Y ", " y ").replace(" El ", " el ")
    for pref in ("Calle ", "Avenida ", "Paseo ", "Camino ", "Plaza ", "Ronda ", "Vía ", "Via "):
        if n.startswith(pref): return n
    if not t: return None
    art = "" if n.split(" ")[0] in ("de", "del") else ("del " if False else "de ")
    return f"{t} {art}{n}"
def calles(cp, n=12, tipos=("CL", "AV", "PS")):
    d = por_cp.get(cp, {})
    L = [(len(pts), cv) for cv, pts in d.items() if V.get(cv, {}).get('tipoVia') in tipos and len(pts) >= 6]
    L.sort(reverse=True)
    out = []
    for k, cv in L[:n]:
        nm = nombre(V[cv])
        if nm and '---' not in nm: out.append({"via": cv, "nombre": nm, "portales": d[cv]})
    return out
if __name__ == "__main__":
    for cp in ("50001", "50005", "50009", "50017", "50015"):
        print(cp, [ (c['nombre'], len(c['portales'])) for c in calles(cp, 8)])
