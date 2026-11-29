"""Ofertas de vivienda en Zaragoza desde la API oficial de Idealista.

Se ejecuta en GitHub Actions después de scripts/actualizar.py.
Solo usa la biblioteca estándar de Python.

- Las credenciales se leen de los secrets del repositorio (IDEALISTA_API_KEY e
  IDEALISTA_API_SECRET). Nunca se escriben en el código ni en los datos.
- Sin credenciales no hace ninguna llamada: deja las ofertas como estaban y anota
  "sin credenciales" en el estado de las fuentes.
- No lee la web de Idealista ni usa otros servicios: solo la Property Search API.
- Las fotos no se copian: se guarda el enlace a la miniatura que devuelve la API y
  cada oferta enlaza a su anuncio en idealista.com.

Endpoints y parámetros según la documentación de la Property Search API v3.5 que
Idealista envía junto con las claves. Si al recibirla cambia algo, se ajusta en
TOKEN_URL, buscar() y limpiar().
"""
import base64
import datetime as dt
import json
import os
import pathlib
import re
import time
import urllib.error
import urllib.parse
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DATA = RAIZ / "data"
OFERTAS = DATA / "ofertas.json"
ESTADO = DATA / "estado-fuentes.json"
INDEX = RAIZ / "index.html"
HOY = dt.date.today().isoformat()

BASE = os.environ.get("IDEALISTA_API_BASE", "https://api.idealista.com")
TOKEN_URL = BASE + "/oauth/token"
SEARCH_URL = BASE + "/3.5/es/search"
CENTRO = "41.6488,-0.8891"        # plaza de España, Zaragoza
RADIO = 6000                      # metros: cubre la ciudad consolidada
POR_PAGINA = 50                   # máximo que admite la API
PAGINAS = int(os.environ.get("OFERTAS_PAGINAS", "1"))  # el plan gratuito tiene un cupo mensual de peticiones
OPERACIONES = ("rent", "sale")

FUENTE = {"id": "idealista-api", "n": "Idealista · Property Search API (ofertas de vivienda en Zaragoza)",
          "url": "https://developers.idealista.com/access-request", "frecuencia": "Diaria"}


def post(url, datos, cabeceras, timeout=40):
    cuerpo = urllib.parse.urlencode(datos).encode()
    req = urllib.request.Request(url, data=cuerpo, headers={"Content-Type": "application/x-www-form-urlencoded;charset=UTF-8", **cabeceras})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def token(clave, secreto):
    par = f"{urllib.parse.quote(clave)}:{urllib.parse.quote(secreto)}".encode()
    r = post(TOKEN_URL, {"grant_type": "client_credentials", "scope": "read"},
             {"Authorization": "Basic " + base64.b64encode(par).decode()})
    return r["access_token"]


def buscar(tk, operacion, pagina):
    return post(SEARCH_URL, {
        "country": "es", "operation": operacion, "propertyType": "homes",
        "center": CENTRO, "distance": RADIO, "maxItems": POR_PAGINA, "numPage": pagina,
        "order": "publicationDate", "sort": "desc", "locale": "es",
    }, {"Authorization": "Bearer " + tk})


def limpiar(e, operacion, previas):
    """Se guardan solo los campos que usa la app. Ningún dato de contacto."""
    cod = str(e.get("propertyCode", ""))
    url = e.get("url") or (f"https://www.idealista.com/inmueble/{cod}/" if cod else "")
    if not cod or not url.startswith("https://www.idealista.com/"):
        return None
    foto = e.get("thumbnail") or ""
    if foto and not foto.startswith("https://"):
        foto = ""
    num = lambda k: e.get(k) if isinstance(e.get(k), (int, float)) else None
    return {
        "id": cod, "op": "alquiler" if operacion == "rent" else "venta", "url": url, "foto": foto,
        "precio": num("price"), "m2": num("size"), "pm2": num("priceByArea"), "hab": num("rooms"), "banos": num("bathrooms"),
        "planta": str(e.get("floor") or ""), "ascensor": e.get("hasLift"), "exterior": e.get("exterior"),
        "tipo": e.get("propertyType") or "", "barrio": e.get("neighborhood") or "", "distrito": e.get("district") or "",
        "direccion": e.get("address") or "", "lat": num("latitude"), "lon": num("longitude"),
        "fotos": num("numPhotos"), "visto_desde": previas.get(cod, {}).get("visto_desde", HOY), "visto": HOY,
    }


def inyectar(html, bloque, datos):
    txt = json.dumps(datos, ensure_ascii=False).replace("</", "<\\/")
    html, n = re.subn(rf'(<script type="application/json" id="{bloque}">)(.*?)(</script>)',
                      lambda m: m.group(1) + txt + m.group(3), html, count=1, flags=re.S)
    if n != 1:
        raise SystemExit(f"No se encuentra el bloque {bloque} en index.html")
    return html


def main():
    previo = json.loads(OFERTAS.read_text(encoding="utf-8")) if OFERTAS.exists() else {"ofertas": []}
    previas = {o["id"]: o for o in previo.get("ofertas", [])}
    clave, secreto = os.environ.get("IDEALISTA_API_KEY", ""), os.environ.get("IDEALISTA_API_SECRET", "")
    nuevos = 0
    if not clave or not secreto:
        estado, msg = "sin_credenciales", "Faltan los secrets IDEALISTA_API_KEY e IDEALISTA_API_SECRET. No se ha hecho ninguna llamada."
        salida = previo
    else:
        try:
            tk = token(clave, secreto)
            ofertas, vistos = [], set()
            for op in OPERACIONES:
                for pag in range(1, PAGINAS + 1):
                    r = buscar(tk, op, pag)
                    for e in r.get("elementList", []):
                        o = limpiar(e, op, previas)
                        if o and o["id"] not in vistos:
                            vistos.add(o["id"])
                            ofertas.append(o)
                    if pag >= int(r.get("totalPages") or 1):
                        break
                    time.sleep(1.2)  # la API limita a una petición por segundo
                time.sleep(1.2)
            nuevos = sum(1 for o in ofertas if o["id"] not in previas)
            salida = {"consultado": HOY, "fuente": "Idealista Property Search API", "ofertas": ofertas}
            estado = "novedad" if nuevos else "ok"
            msg = f"{len(ofertas)} ofertas en la búsqueda de hoy; {nuevos} no estaban ayer."
        except urllib.error.HTTPError as e:  # credenciales rechazadas, cupo agotado...
            estado, msg, salida = "error", f"La API ha respondido {e.code}. Se mantienen las últimas ofertas.", previo
        except Exception as e:
            estado, msg, salida = "error", f"No se ha podido consultar ({type(e).__name__}). Se mantienen las últimas ofertas.", previo
    salida["estado"], salida["mensaje"] = estado, msg
    OFERTAS.write_text(json.dumps(salida, ensure_ascii=False, indent=1), encoding="utf-8")

    est = json.loads(ESTADO.read_text(encoding="utf-8")) if ESTADO.exists() else {"ultima": HOY, "fuentes": []}
    est["fuentes"] = [f for f in est.get("fuentes", []) if f.get("id") != FUENTE["id"]]
    est["fuentes"].append({**FUENTE, "estado": "pendiente" if estado == "sin_credenciales" else estado, "mensaje": msg,
                           "comprobado": HOY, "nuevos": nuevos,
                           "ultimo_valido": salida.get("consultado", "")})
    ESTADO.write_text(json.dumps(est, ensure_ascii=False, indent=1), encoding="utf-8")

    html = INDEX.read_text(encoding="utf-8")
    html = inyectar(html, "datos-ofertas", salida)
    html = inyectar(html, "datos-sync", est)
    INDEX.write_text(html, encoding="utf-8")
    print(msg)


if __name__ == "__main__":
    main()
