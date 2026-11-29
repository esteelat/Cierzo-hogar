"""Genera ofertas SIMULADAS para la demostración. Precios por m² calibrados con los
informes públicos por distrito (Idealista oct. 2026, Fotocasa nov. 2026) que ya usa
la app. Calles reales de cada distrito, sin número de portal. No copia ningún anuncio."""
import json, random, datetime as dt, pathlib
random.seed(1729)
M = json.load(open(pathlib.Path(__file__).resolve().parent.parent / 'data' / 'mercado.json', encoding='utf-8'))
D = {d['n']: d for d in M['distritos']}
CIU_A, CIU_V = 12.4, 2363
CALLES = {
 "Centro": ["Calle de Joaquín Costa", "Calle de Zurita", "Calle de Cádiz", "Calle de Bilbao", "Paseo de Sagasta"],
 "Delicias": ["Calle de Delicias", "Avenida de Madrid", "Calle de Unceta", "Vía Univérsitas", "Calle de Rioja"],
 "Universidad · San Francisco": ["Calle de Corona de Aragón", "Calle de Pedro Cerbuna", "Avenida de Valencia", "Calle de Fernando el Católico"],
 "Las Fuentes": ["Calle de Compromiso de Caspe", "Calle de Fray Luis Urbano", "Calle de Florentino Ballesteros"],
 "Torrero · La Paz": ["Calle de Fray Julián Garcés", "Avenida de América"],
 "Miraflores · San José": ["Avenida de San José", "Calle de Miguel Servet"],
 "Casco Histórico": ["Calle de San Pablo", "Calle Mayor", "Calle de Predicadores"],
 "Almozara": ["Avenida de Puerta Sancho", "Calle de Sixto Celorrio"],
 "Actur · Rey Fernando": ["Calle de Gertrudis Gómez de Avellaneda", "Avenida de Pablo Ruiz Picasso"],
 "Arrabal · Barrio Jesús": ["Calle de Sobrarbe", "Calle del Marqués de la Cadena"],
}
PESO = {"Centro": 4, "Delicias": 5, "Universidad · San Francisco": 5, "Las Fuentes": 3, "Torrero · La Paz": 3,
        "Miraflores · San José": 3, "Casco Histórico": 3, "Almozara": 2, "Actur · Rey Fernando": 3, "Arrabal · Barrio Jesús": 2}
HOY = dt.date(2026, 11, 29)
def ref(dn, op):
    d = D[dn]
    if op == "alquiler": return d.get('ia') or d.get('fa') or CIU_A
    return d.get('iv') or d.get('fv') or CIU_V
BOLSA = []
def elegir():
    if not BOLSA:
        BOLSA.extend([d for d, w in PESO.items() for _ in range(w)]); random.shuffle(BOLSA)
    return BOLSA.pop()

TXT_A = {
 "estudio": ["Estudio reformado, ideal para una persona. Cocina americana equipada y armarios empotrados.",
             "Estudio luminoso a pocos minutos del tranvía. Se alquila amueblado; gastos de comunidad incluidos."],
 "piso": ["Piso amueblado y listo para entrar. Calefacción individual de gas y ventanas de climalit.",
          "Vivienda exterior con mucha luz. Cocina independiente con electrodomésticos. Se piden dos mensualidades de garantía además de la fianza.",
          "Piso reformado, cerca de paradas de autobús y supermercados. Ideal para estudiantes o para compartir.",
          "Buena distribución: salón, cocina con galería y baño completo. Contrato de larga duración."],
 "atico": ["Ático con terraza de uso privado y vistas despejadas. Amueblado."],
 "habitacion": ["Habitación en piso compartido con otros dos estudiantes. Gastos incluidos y wifi.",
                "Habitación exterior con cama de 135 y escritorio. Piso tranquilo, se busca persona trabajadora o estudiante.",
                "Habitación amueblada en piso reformado. Baño compartido con una persona."],
}
TXT_V = {
 "piso": ["Piso para entrar a vivir, con calefacción y aire acondicionado. Trastero incluido.",
          "Vivienda a reformar con muy buena distribución. Oportunidad para inversión o primera vivienda.",
          "Piso exterior en finca con ascensor. Tres orientaciones y mucha luz natural.",
          "Reformado hace pocos años: suelos de tarima, cocina nueva y baño con plato de ducha."],
 "estudio": ["Estudio con buena rentabilidad para alquiler. Actualmente vacío."],
 "atico": ["Ático con terraza de 20 m², ascensor y plaza de garaje opcional."],
}
def oferta(i, op, tipo):
    dn = elegir()
    calle = random.choice(CALLES[dn])
    r = ref(dn, op)
    if tipo == "habitacion":
        m2 = random.choice([75, 80, 85, 90, 95, 100]); hab = random.choice([3, 4]); precio = random.choice(range(290, 430, 10))
        pm2 = None
    else:
        hab = {"estudio": 0, "atico": random.choice([2, 3])}.get(tipo, random.choices([1, 2, 3, 4], [1, 4, 4, 2])[0])
        m2 = {0: random.randint(32, 48), 1: random.randint(42, 58), 2: random.randint(55, 78), 3: random.randint(72, 102), 4: random.randint(95, 135)}[hab]
        f = min(1.15, max(0.87, random.lognormvariate(0, 0.08))) * (0.95 if m2 > 95 else 1.0)
        pm2 = r * f
        precio = int(round(pm2 * m2, -1)) if op == "alquiler" else int(round(pm2 * m2 / 500) * 500)
        pm2 = round(precio / m2, 1 if op == "alquiler" else 0)
    planta = random.choice(["Bajo", "1.ª", "2.ª", "3.ª", "4.ª", "5.ª", "6.ª", "7.ª"]) if tipo != "atico" else random.choice(["7.ª", "8.ª", "9.ª"])
    asc = planta not in ("Bajo",) and random.random() > (0.15 if dn not in ("Casco Histórico", "Delicias") else 0.4)
    ext = random.random() > 0.25
    estado = random.choices(["Buen estado", "Reformado", "A reformar", "Para entrar a vivir"], [4, 3, 1 if op == "venta" else 0, 2])[0]
    dias = random.choice([0, 0, 1, 2, 3, 4, 6, 8, 11, 15, 19, 24, 31, 38])
    baja = op == "venta" and dias > 14 and random.random() < 0.45 or op == "alquiler" and dias > 20 and random.random() < 0.3
    precio_ant = int(round(precio * random.uniform(1.03, 1.08) / (10 if op == "alquiler" else 1000)) * (10 if op == "alquiler" else 1000)) if baja else None
    txt = random.choice((TXT_A if op == "alquiler" else TXT_V)[tipo])
    jov = tipo in ("habitacion", "estudio") or (op == "alquiler" and hab <= 2) or (op == "alquiler" and dn in ("Universidad · San Francisco", "Centro", "Delicias") and hab >= 3 and random.random() < .5)
    if jov and tipo == "piso" and op == "alquiler" and hab >= 3: txt = "Para estudiantes o jóvenes trabajadores. " + txt
    foto = {"habitacion": "dormitorio", "estudio": random.choice(["salon", "cocina"]), "atico": "salon"}.get(tipo, random.choice(["salon", "cocina", "dormitorio"]))
    return {"id": f"SIM-{i:02d}", "sim": True, "op": op, "tipo": tipo, "url": "", "foto": foto, "fv": random.randint(0, 15),
            "precio": precio, "precioAnt": precio_ant, "m2": m2, "pm2": pm2, "hab": hab, "banos": 2 if hab >= 4 or (hab == 3 and m2 > 90) else 1,
            "planta": planta, "ascensor": asc, "exterior": ext, "estado": estado, "distrito": dn, "barrio": "", "direccion": calle,
            "anunciante": random.choices(["Particular", "Profesional"], [2, 3])[0], "jovenes": jov,
            "amueblado": op == "alquiler" and random.random() < 0.8, "fotos": random.randint(8, 32), "desc": txt,
            "visto_desde": (HOY - dt.timedelta(days=dias)).isoformat(), "visto": HOY.isoformat()}
plan = [("alquiler", "piso")] * 13 + [("alquiler", "estudio")] * 3 + [("alquiler", "habitacion")] * 4 + [("alquiler", "atico")] + \
       [("venta", "piso")] * 12 + [("venta", "estudio")] + [("venta", "atico")]
L = [oferta(i + 1, op, t) for i, (op, t) in enumerate(plan)]
out = {"consultado": HOY.isoformat(), "fuente": "Ofertas simuladas para la demostración", "simulado": True, "ofertas": L}
json.dump(out, open(pathlib.Path(__file__).resolve().parent.parent / 'data' / 'ofertas-simuladas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for o in L: print(o['id'], o['op'][:4], o['tipo'][:4], o['distrito'][:14].ljust(14), o['direccion'][:28].ljust(28), o['precio'], o['m2'], o['pm2'], o['hab'], o['planta'], o['precioAnt'] or "", "J" if o['jovenes'] else "")
