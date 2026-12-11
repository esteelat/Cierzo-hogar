"""13 anuncios DEMO para el portal de Cierzo Hogar. Precios por m² a partir de los informes
públicos por distrito; calles reales (callejero IDEZar) con ubicación aproximada."""
import json, random
from situar import IDX, norm, bonito, punto, por_cp, cp_de, DIST_CP
from geo_calles import calles
random.seed(77)
def calle(dist, nombre=None, cp=None):
    cps = [cp] if cp else DIST_CP[dist]
    if nombre:
        for cv in IDX.get(norm(nombre), []):
            for c in cps:
                pts = por_cp.get(c, {}).get(cv, [])
                if len(pts) >= 3:
                    la, lo = punto(pts, c); return bonito(cv), c, la, lo
    c = random.choice(cps); k = random.choice(calles(c, 12)[1:9])
    la, lo = punto(k['portales'], c); return bonito(k['via']), c, la, lo
A = [
 dict(id="P-01", op="venta", tipo="piso", precio=309000, m2=105, hab=3, banos=2, planta="6.ª", ascensor=True, exterior=True, estado="Buen estado",
      dist="Actur · Rey Fernando", barrio="Actur", calle="Avenida de Pablo Ruiz Picasso", fotos=["c1", "k1", "s1"], anio=2004, orient="Sur", cee="D", gc=95,
      caract=["Piscina comunitaria", "Plaza de garaje incluida", "Trastero", "Aire acondicionado", "Calefacción central", "Zona verde"],
      desc="Piso de tres dormitorios en una urbanización con piscina y jardín en el Actur. Salón con salida a terraza, cocina equipada y dos baños completos, uno en el dormitorio principal. El precio incluye plaza de garaje y trastero en la misma finca. A cinco minutos andando del tranvía y del centro comercial."),
 dict(id="P-02", op="alquiler", tipo="piso", precio=990, m2=82, hab=3, banos=1, planta="4.ª", ascensor=True, exterior=True, estado="Reformado",
      dist="Delicias", barrio="Delicias", fotos=["c2", "k2", "s2"], anio=1978, orient="Este", cee="E", fianza=1, amueblado=True,
      caract=["Terraza con toldo", "Amueblado", "Calefacción individual de gas", "Ventanas de climalit", "Armarios empotrados"],
      desc="Piso reformado y amueblado en una calle tranquila de Delicias. Tiene tres habitaciones, salón comedor con mucha luz y una terraza con toldo para comer fuera. Cocina con lavavajillas y frigorífico combi. Se pide una mensualidad de fianza y nómina o aval."),
 dict(id="P-03", op="venta", tipo="piso", precio=215000, precioAnt=224000, m2=96, hab=3, banos=2, planta="3.ª", ascensor=True, exterior=True, estado="Buen estado",
      dist="Las Fuentes", barrio="Las Fuentes", fotos=["c3", "k3"], anio=1999, orient="Suroeste", cee="E", gc=70,
      caract=["Jardín comunitario", "Terraza", "Portal reformado", "Calefacción individual", "Trastero"],
      desc="Vivienda de 96 m² en una finca de ladrillo con patio ajardinado interior. Tres habitaciones, dos baños y una terraza grande orientada al suroeste. El portal se reformó hace dos años. Buena opción como primera vivienda: colegios, centro de salud y autobuses a la puerta."),
 dict(id="P-04", op="venta", tipo="piso", precio=325000, m2=110, hab=3, banos=2, planta="5.ª", ascensor=True, exterior=True, estado="Reformado",
      dist="Casco Histórico", barrio="Casco Histórico", calle="Paseo de Echegaray y Caballero", fotos=["c4", "s3"], anio=1965, orient="Norte", cee="D", gc=110,
      caract=["Vistas al Pilar y al Ebro", "Terraza", "Portero físico", "Aire acondicionado", "Reformado en 2022"],
      desc="Quinta planta con terraza y vistas al Pilar y al Ebro, en pleno Casco Histórico. Reformado por completo en 2022: suelos nuevos, carpintería de aluminio, cocina abierta y baños con plato de ducha. Tres dormitorios exteriores. Finca con portero y ascensor."),
 dict(id="P-05", op="alquiler", tipo="piso", precio=850, m2=68, hab=2, banos=1, planta="3.ª", ascensor=True, exterior=True, estado="Para entrar a vivir",
      dist="Universidad · San Francisco", barrio="Romareda", cp="50009", fotos=["c5", "k4", "s4"], anio=2008, orient="Sur", cee="C", fianza=1, amueblado=True, jov=True,
      caract=["Balcón", "Amueblado", "Cerca del campus San Francisco", "Calefacción individual", "Admite mascotas"],
      desc="Piso de dos habitaciones en la Romareda, a diez minutos andando del campus de San Francisco y del Hospital Clínico. Amueblado, con balcón y cocina independiente. Encaja bien para dos estudiantes o una pareja joven. Gastos de comunidad incluidos en el precio."),
 dict(id="P-06", op="alquiler", tipo="piso", precio=860, m2=70, hab=2, banos=1, planta="2.ª", ascensor=True, exterior=True, estado="Reformado",
      dist="Miraflores · San José", barrio="San José", calle="Avenida de San José", fotos=["k5"], anio=1982, orient="Oeste", cee="E", fianza=1, amueblado=True, jov=True,
      caract=["Cocina nueva", "Balcón", "Amueblado", "Calefacción individual"],
      desc="Dos habitaciones en San José, con la cocina recién estrenada y salida a balcón. Se alquila amueblado y con electrodomésticos. Parada de autobús en la misma calle y mercado a dos minutos."),
 dict(id="P-07", op="venta", tipo="piso", precio=189000, m2=85, hab=3, banos=1, planta="4.ª", ascensor=True, exterior=True, estado="Buen estado",
      dist="Almozara", barrio="La Almozara", fotos=["k6"], anio=1992, orient="Sur", cee="E", gc=60,
      caract=["Balcón", "Cerca de la ribera del Ebro", "Calefacción individual", "Armarios empotrados"],
      desc="Piso de tres habitaciones en La Almozara, a un paseo de la ribera del Ebro y del parque. Cocina actualizada, salón con balcón y baño completo. Comunidad con ascensor y gastos bajos."),
 dict(id="P-08", op="alquiler", tipo="piso", precio=1250, m2=95, hab=3, banos=2, planta="5.ª", ascensor=True, exterior=True, estado="Para entrar a vivir",
      dist="Centro", barrio="Centro", fotos=["k7"], anio=1970, orient="Sur", cee="D", fianza=2, amueblado=False,
      caract=["Exterior a calle principal", "Dos baños", "Aire acondicionado", "Calefacción central"],
      desc="Piso amplio en el centro, junto a los Paseos. Tres dormitorios, dos baños y cocina con salida a galería. Sin amueblar, para contrato de larga duración. Se piden dos mensualidades de fianza."),
 dict(id="P-09", op="venta", tipo="piso", precio=152000, m2=72, hab=2, banos=1, planta="1.ª", ascensor=False, exterior=True, estado="Buen estado",
      dist="Torrero · La Paz", barrio="Torrero", calle="Calle de Fray Julián Garcés", fotos=["k8"], anio=1975, orient="Este", cee="F", gc=35,
      caract=["Cocina reformada", "Gastos de comunidad bajos", "Cerca del Parque Grande", "Calefacción individual"],
      desc="Dos habitaciones en Torrero, en un primer piso sin ascensor. La cocina está reformada y el resto de la vivienda en buen estado. A diez minutos del Parque Grande y con el tranvía cerca. Pensado para primera vivienda o para alquilar."),
 dict(id="P-10", op="alquiler", tipo="piso", precio=790, m2=65, hab=2, banos=1, planta="3.ª", ascensor=True, exterior=True, estado="Reformado",
      dist="Arrabal · Barrio Jesús", barrio="Arrabal", fotos=["k9"], anio=1988, orient="Sur", cee="E", fianza=1, amueblado=True, jov=True,
      caract=["Amueblado", "Balcón", "Cerca de la estación del Portillo en bus", "Calefacción individual"],
      desc="Piso de dos habitaciones en el Arrabal, reformado y amueblado. Cocina con microondas, horno y lavavajillas, y un balcón pequeño. A diez minutos andando del Pilar cruzando el Puente de Piedra."),
 dict(id="P-11", op="alquiler", tipo="estudio", precio=560, m2=42, hab=0, banos=1, planta="2.ª", ascensor=True, exterior=True, estado="Reformado",
      dist="Delicias", barrio="Delicias", calle="Calle de Delicias", fotos=["salon"], anio=1972, orient="Sur", cee="E", fianza=1, amueblado=True, jov=True,
      caract=["Amueblado", "Gastos de comunidad incluidos", "Calefacción eléctrica"],
      desc="Estudio reformado para una persona, con zona de salón, cocina americana y baño con plato de ducha. Se alquila amueblado y con la comunidad incluida."),
 dict(id="P-12", op="alquiler", tipo="habitacion", precio=340, m2=95, hab=4, banos=2, planta="4.ª", ascensor=True, exterior=True, estado="Buen estado",
      dist="Universidad · San Francisco", barrio="Universidad", calle="Calle de Pedro Cerbuna", fotos=["dormitorio"], anio=1980, orient="Este", cee="E", fianza=1, amueblado=True, jov=True,
      caract=["Gastos incluidos", "Wifi", "Escritorio en la habitación", "Piso compartido con estudiantes"],
      desc="Habitación exterior en un piso compartido de cuatro, junto a la Plaza San Francisco. Cama de 135, escritorio y armario. Gastos e internet incluidos. Se busca estudiante o persona trabajadora."),
 dict(id="P-13", op="alquiler", tipo="piso", precio=920, m2=80, hab=3, banos=1, planta="2.ª", ascensor=True, exterior=False, estado="Para entrar a vivir",
      dist="Las Fuentes", barrio="Las Fuentes", fotos=["cocina"], anio=1985, orient="Norte", cee="E", fianza=1, amueblado=True, jov=True,
      caract=["Amueblado", "Cocina con isla", "Calefacción individual", "Para compartir"],
      desc="Piso de tres habitaciones en Las Fuentes, interior y muy tranquilo. La cocina tiene isla y está totalmente equipada. Adecuado para compartir entre tres estudiantes o trabajadores."),
]
DIAS = [0, 1, 2, 3, 5, 6, 8, 10, 13, 16, 20, 25, 31]
from datetime import date, timedelta
HOY = date(2026, 12, 11)
L = []
for i, a in enumerate(A):
    direccion, cp, la, lo = calle(a['dist'], a.get('calle'), a.get('cp'))
    o = {"id": a['id'], "sim": True, "op": a['op'], "tipo": a['tipo'], "url": "", "fotos": a['fotos'],
         "precio": a['precio'], "precioAnt": a.get('precioAnt'), "m2": a['m2'],
         "pm2": None if a['tipo'] == "habitacion" else round(a['precio'] / a['m2'], 1 if a['op'] == "alquiler" else 0),
         "hab": a['hab'], "banos": a['banos'], "planta": a['planta'], "ascensor": a['ascensor'], "exterior": a['exterior'],
         "estado": a['estado'], "distrito": a['dist'], "barrio": a['barrio'], "direccion": direccion, "cp": cp, "lat": la, "lon": lo,
         "anunciante": "Cierzo Hogar (demo)", "jovenes": bool(a.get('jov')), "amueblado": bool(a.get('amueblado')),
         "anio": a['anio'], "orientacion": a['orient'], "cee": a['cee'], "gastosCom": a.get('gc'), "fianza": a.get('fianza'),
         "caract": a['caract'], "desc": a['desc'],
         "visto_desde": (HOY - timedelta(days=DIAS[i])).isoformat(), "visto": HOY.isoformat()}
    assert cp_de(la, lo) == cp
    L.append(o); print(o['id'], o['op'], o['distrito'], '|', direccion, cp)
json.dump({"consultado": HOY.isoformat(), "fuente": "Anuncios de demostración de Cierzo Hogar", "simulado": True, "ofertas": L},
          open('ofertas-sim.json', 'w'), ensure_ascii=False, indent=1)
