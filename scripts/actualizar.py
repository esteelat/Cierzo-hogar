"""Actualización automática de los datos de mercado de Cierzo Hogar.

Se ejecuta en GitHub Actions (ver .github/workflows/actualizar-mercado.yml).
Solo usa la biblioteca estándar de Python.

Qué hace en cada ejecución:
1. Comprueba cada fuente pública (INE, AEAT, Registradores, Cátedra Unizar, Ayuntamiento).
2. Si una fuente tiene API (INE), descarga los datos y los añade a data/historico.csv
   sin duplicados: un valor igual se descarta; un valor distinto se guarda como versión nueva.
3. Si una fuente solo publica PDF o tablas web, avisa de que hay una edición nueva
   para cargarla a mano (no se inventan datos ni se extraen de forma no autorizada).
4. Si una fuente falla, se mantienen los últimos datos válidos y se anota el error.
5. Escribe data/estado-fuentes.json y copia ambos datos dentro de index.html.
"""
import csv
import datetime as dt
import json
import pathlib
import re
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DATA = RAIZ / "data"
HIST = DATA / "historico.csv"
ESTADO = DATA / "estado-fuentes.json"
INDEX = RAIZ / "index.html"
CAMPOS = ["fuente", "fecha_publicacion", "fecha_consulta", "periodo", "zona", "indicador", "valor", "unidad", "validacion", "version"]
UA = {"User-Agent": "CierzoHogar-ControlGestion/1.0 (trabajo academico; contacto en el README)"}
HOY = dt.date.today().isoformat()


def get(url, timeout=40):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.read()


def existe(url):
    try:
        st, _ = get(url)
        return st == 200
    except Exception:
        return False


def leer_hist():
    if not HIST.exists():
        return []
    with HIST.open(encoding="utf-8") as f:
        return list(csv.DictReader(f))


def guardar_hist(filas):
    with HIST.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=CAMPOS)
        w.writeheader()
        w.writerows(filas)


def anadir(hist, fila):
    """Devuelve 'nuevo', 'version' o 'duplicado'."""
    clave = (fila["fuente"], fila["indicador"], fila["zona"], fila["periodo"])
    previas = [h for h in hist if (h["fuente"], h["indicador"], h["zona"], h["periodo"]) == clave]
    if any(float(h["valor"]) == float(fila["valor"]) for h in previas):
        return "duplicado"
    fila["version"] = str(max([int(h.get("version") or 1) for h in previas] or [0]) + 1)
    hist.append(fila)
    return "version" if previas else "nuevo"


# ---------- Fuentes ----------
def ine_ipva(hist):
    """INE, Índice de Precios de Vivienda en Alquiler por distritos (tabla 59061). API JSON pública."""
    url = "https://servicios.ine.es/wstempus/js/es/DATOS_TABLA/59061?tip=AM&nult=3"
    _, cuerpo = get(url, timeout=90)
    series = json.loads(cuerpo)
    nuevos = 0
    ultimo = ""
    for s in series:
        nombre = s.get("Nombre", "")
        if not nombre.startswith("Zaragoza") or "Índice" not in nombre or "Total" not in nombre:
            continue
        m = re.search(r"distrito (\d+)", nombre)
        zona = f"Zaragoza · distrito censal {m.group(1)}" if m else "Zaragoza"
        for d in s.get("Data", []):
            anyo = d.get("Anyo")
            if anyo is None and d.get("Fecha"):
                anyo = dt.datetime.utcfromtimestamp(d["Fecha"] / 1000).year
            if d.get("Valor") is None or anyo is None:
                continue
            r = anadir(hist, {"fuente": "INE · IPVA tabla 59061", "fecha_publicacion": "", "fecha_consulta": HOY,
                              "periodo": str(anyo), "zona": zona, "indicador": "Índice de precios de alquiler (base 2015)",
                              "valor": str(d["Valor"]), "unidad": "índice", "validacion": "Descargado de la API del INE"})
            nuevos += r != "duplicado"
            ultimo = max(ultimo, str(anyo))
    if not ultimo:
        raise ValueError("la tabla no trae series de Zaragoza; puede haber cambiado su estructura")
    return "novedad" if nuevos else "ok", (f"{nuevos} valor nuevo" if nuevos == 1 else f"{nuevos} valores nuevos") if nuevos else "Sin datos nuevos", ultimo, nuevos


def aeat(estado_prev):
    """AEAT publica tablas web sin API: se comprueba si existe la edición siguiente."""
    base = "https://sede.agenciatributaria.gob.es/AEAT/Contenidos_Comunes/La_Agencia_Tributaria/Estadisticas/Publicaciones/sites/irpfvivienda/{}/mapa.html"
    ultimo = int(estado_prev.get("ultimo_valido") or 2024)
    if existe(base.format(ultimo + 1)):
        return "novedad", f"Publicado el ejercicio {ultimo + 1}: hay que cargar sus tablas por código postal", str(ultimo), 0
    if not existe(base.format(ultimo)):
        raise ValueError("no responde la página de la última edición conocida")
    return "ok", f"Sin edición nueva; la última es el ejercicio {ultimo}", str(ultimo), 0


def registradores(estado_prev):
    """Estadística Registral Inmobiliaria: PDF trimestral. Se comprueba el trimestre siguiente."""
    y, q = (estado_prev.get("ultimo_valido") or "2026-1").split("-")
    y, q = int(y), int(q)
    ny, nq = (y + 1, 1) if q == 4 else (y, q + 1)
    url = f"https://www.registradores.org/documents/d/guest/eri-{ny}_{nq}t"
    if existe(url):
        return "novedad", f"Publicada la estadística del {nq}T {ny}: hay que cargarla", f"{ny}-{nq}", 0
    return "ok", f"Sin trimestre nuevo; el último conocido es el {q}T {y}", f"{y}-{q}", 0


def catedra(estado_prev):
    """Cátedra de Mercado Inmobiliario (Unizar): busca informes de Aragón nuevos en su web."""
    _, cuerpo = get("https://catedramercadoinmobiliario.unizar.es/")
    pdfs = sorted(set(re.findall(r'href="([^"]+Aragon[^"]+\.pdf)"', cuerpo.decode("utf-8", "ignore"))))
    conocidos = set(estado_prev.get("conocidos", []))
    nuevos = [p for p in pdfs if p not in conocidos]
    estado_prev["conocidos"] = sorted(conocidos | set(pdfs))
    if conocidos and nuevos:
        return "novedad", "Informe nuevo: " + ", ".join(p.rsplit("/", 1)[-1] for p in nuevos), nuevos[-1], 0
    return "ok", f"{len(pdfs)} informes localizados; ninguno nuevo", estado_prev.get("ultimo_valido", ""), 0


def ayuntamiento(estado_prev):
    """API REST del Ayuntamiento de Zaragoza: se comprueba que responde el catálogo."""
    st, cuerpo = get("https://www.zaragoza.es/sede/servicio/catalogo/api.json")
    json.loads(cuerpo)
    return "ok", "Catálogo de la API accesible", HOY, 0


FUENTES = [
    ("ine", "INE · Índice de Precios de Vivienda en Alquiler", "https://ine.es/dyngs/Prensa/IPVA2024.htm", "Diaria (publicación anual)", "api"),
    ("aeat", "Agencia Tributaria · Estadística de viviendas en el IRPF", "https://sede.agenciatributaria.gob.es/AEAT/Contenidos_Comunes/La_Agencia_Tributaria/Estadisticas/Publicaciones/sites/irpfvivienda/2024/mapa.html", "Semanal (publicación anual)", aeat),
    ("registradores", "Colegio de Registradores · Estadística Registral Inmobiliaria", "https://www.registradores.org/actualidad/portal-estadistico-registral/estadisticas-de-propiedad", "Semanal (publicación trimestral)", registradores),
    ("catedra", "Cátedra de Mercado Inmobiliario (Universidad de Zaragoza)", "https://catedramercadoinmobiliario.unizar.es/", "Semanal (publicación trimestral)", catedra),
    ("ayto", "Ayuntamiento de Zaragoza · API REST de datos abiertos", "https://zaragoza.es/sede/portal/datos-abiertos/api", "Semanal", ayuntamiento),
]


def main():
    hist = leer_hist()
    previo = json.loads(ESTADO.read_text(encoding="utf-8")) if ESTADO.exists() else {}
    prev_f = {f["id"]: f for f in previo.get("fuentes", [])}
    lunes = dt.date.today().weekday() == 0
    salida = []
    for fid, nombre, url, frecuencia, fn in FUENTES:
        p = dict(prev_f.get(fid, {}))
        semanal = frecuencia.startswith("Semanal")
        if semanal and not lunes and p.get("comprobado"):
            salida.append(p)  # aún no le toca: se conserva el estado anterior
            continue
        try:
            estado, msg, ultimo, nuevos = ine_ipva(hist) if fn == "api" else fn(p)
            p.update(estado=estado, mensaje=msg, ultimo_valido=ultimo, nuevos=nuevos)
        except Exception as e:  # la fuente falla: se mantienen los últimos datos válidos
            p.update(estado="error", mensaje=f"No se ha podido comprobar ({type(e).__name__}: {e}). Se mantienen los últimos datos válidos.", nuevos=0)
        p.update(id=fid, n=nombre, url=url, frecuencia=frecuencia, comprobado=HOY)
        salida.append(p)
    guardar_hist(hist)
    manana = (dt.date.today() + dt.timedelta(days=1)).isoformat()
    estado = {"ultima": HOY, "proxima": manana, "fuentes": salida}
    ESTADO.write_text(json.dumps(estado, ensure_ascii=False, indent=1), encoding="utf-8")

    # Copia los datos dentro de index.html para que la web funcione sin servidor.
    ext = [{"fuente": h["fuente"], "pub": h["fecha_publicacion"], "con": h["fecha_consulta"], "periodo": h["periodo"],
            "zona": h["zona"], "ind": h["indicador"], "valor": float(h["valor"]), "u": h["unidad"],
            "val": h["validacion"], "ver": int(h.get("version") or 1)} for h in hist]
    html = INDEX.read_text(encoding="utf-8")
    for bloque, datos in (("datos-sync", estado), ("datos-hist-ext", ext)):
        txt = json.dumps(datos, ensure_ascii=False).replace("</", "<\\/")
        html, n = re.subn(rf'(<script type="application/json" id="{bloque}">)(.*?)(</script>)',
                          lambda m: m.group(1) + txt + m.group(3), html, count=1, flags=re.S)
        if n != 1:
            raise SystemExit(f"No se encuentra el bloque {bloque} en index.html")
    INDEX.write_text(html, encoding="utf-8")
    print(json.dumps(estado, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
