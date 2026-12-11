"""Mapa base offline de Zaragoza para la app.
- Calles: jerarquía viaria del Ayuntamiento de Zaragoza (IDEZar, WFS movilidad MU1), Ley 37/2007.
- Ebro: trazado aproximado = límite común entre los códigos postales de la margen izquierda
  y de la derecha (CNIG/CartoCiudad), que en el casco urbano siguen el cauce."""
import json
from shapely.geometry import shape, LineString, MultiLineString, box
from shapely.ops import unary_union, linemerge
J = json.load(open('/home/claude/ablanquez/desplazame/motor/data/2026-08-28_idezar_wfs_movilidad-MU1_jerarquia_viaria.json'))
BB = box(-0.985, 41.595, -0.800, 41.715)
cls = {"01": 0, "02": 0, "03": 1, "04": 2, "05": 3, "06": 3}
capas = [[], [], [], []]
for f in J['features']:
    t = (f['properties'].get('tipo') or '04')[:2]
    k = cls.get(t, 2)
    g = shape(f['geometry'])
    if not g.intersects(BB): continue
    g = g.simplify(0.00004 if k >= 2 else 0.00003)
    for ln in (g.geoms if g.geom_type == 'MultiLineString' else [g]):
        if ln.length < 0.00005: continue
        capas[k].append([(round(x, 5), round(y, 5)) for x, y in ln.coords])
# Resto de calles: ejes de todas las vías del callejero municipal (IDEZar, urbanismo:Vias)
E = json.load(open('/home/claude/ablanquez/desplazame/motor/data/2026-08-20_idezar_wfs_urbanismo-vias_ejes.json'))
from shapely.ops import unary_union as _uu
principal = _uu([LineString(l) for k in (0, 1) for l in capas[k]]).buffer(0.00012)
for f in E['features']:
    if not f.get('geometry'): continue
    g = shape(f['geometry'])
    if not g.intersects(BB): continue
    g = g.difference(principal).simplify(0.00004)
    peat = f['properties'].get('tipo_via') in ('AN', 'PQ', 'JR', 'PJ')
    for ln in (getattr(g, 'geoms', [g])):
        if ln.geom_type != 'LineString' or ln.length < 0.00008: continue
        capas[3 if peat else 2].append([(round(x, 5), round(y, 5)) for x, y in ln.coords])
# Ebro
C = json.load(open('src/zgz_cp_full.geojson'))
P = {f['properties']['COD_POSTAL']: shape(f['geometry']) for f in C['features'] if f['properties'].get('CODIGO_INE') == 50297}
norte = unary_union([P[c] for c in ("50014", "50015", "50018", "50016", "50191", "50059", "50058", "50057") if c in P])
sur = unary_union([P[c] for c in P if c not in ("50014", "50015", "50018", "50016", "50191", "50059", "50058", "50057")])
rio = norte.boundary.intersection(sur.boundary)
rio = linemerge([g for g in getattr(rio, 'geoms', [rio]) if g.geom_type in ('LineString', 'MultiLineString')]) if rio.geom_type != 'LineString' else rio
# Se queda solo el tramo urbano que pasa por los puentes del Ebro (OSM): fuera los límites postales que no son río
from shapely.geometry import LineString as _LS
PUENTES = _LS([(-0.9083, 41.6654), (-0.8915, 41.6599), (-0.8814, 41.6590), (-0.8753, 41.6570), (-0.8710, 41.6550), (-0.8620, 41.6530), (-0.8546, 41.6511)])
rio = rio.intersection(box(-0.945, 41.62, -0.8525, 41.6765)).intersection(PUENTES.buffer(0.012)).simplify(0.00012)
rl = [ [(round(x,5),round(y,5)) for x,y in g.coords] for g in getattr(rio,'geoms',[rio]) if g.geom_type=='LineString' and g.length>0.002]
rl = [max(rl, key=len)]  # solo el tramo continuo que pasa por los puentes
def enc(lines):  # deltas enteros a 1e5, ahorra espacio
    out = []
    for ln in lines:
        px = py = 0; a = []
        for x, y in ln:
            X, Y = round(x * 1e5), round(y * 1e5); a += [X - px, Y - py]; px, py = X, Y
        out.append(a)
    return out
D = {"v": 1, "f": "Origen de los datos: Ayuntamiento de Zaragoza (IDEZar), jerarquía viaria 2026", "c": [enc(c) for c in capas], "rio": enc(rl)}
s = json.dumps(D, separators=(',', ':'))
open('basemapa.json', 'w').write(s)
print([len(c) for c in capas], 'rio', [len(l) for l in rl], 'KB', len(s)//1024)
