#!/usr/bin/env python3
"""Prepara los dibujos de colorear a partir de un JPG por palabra.

Entrada:  dibujos/GATO.jpg  (línea negra sobre fondo blanco)
Salida:   public/dibujos/GATO.png         línea con transparencia
          public/dibujos/GATO.zonas.png   mapa de zonas (gris = número de zona)
          src/drawings-manifest.js

Uso, desde la raíz del proyecto:
    python3 scripts/procesar-dibujos.py

Hace falta Pillow y numpy. El script recorta el margen blanco, binariza,
quita el ruido del JPEG, cierra los huecos de pocos píxeles del contorno
y separa las regiones blancas cerradas. El fondo exterior, las pupilas
negras y las manchas minúsculas no se pintan.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "dibujos"
OUT = ROOT / "public" / "dibujos"
MANIFEST = ROOT / "src" / "drawings-manifest.js"

LONG_SIDE = 960
THRESHOLD = 190
# Cuadrado de 5 px: cierra huecos de hasta 4 px y luego devuelve el grosor.
CLOSE = 5
MIN_INK = 24
MIN_REGION = 48

LABELS = {
    "ARBOL": "el árbol",
    "ARDILLA": "la ardilla",
    "BALLENA": "la ballena",
    "BELLOTA": "la bellota",
    "CABALLO": "el caballo",
    "CALABAZA": "la calabaza",
    "CAMPANA": "la campana",
    "CANGREJO": "el cangrejo",
    "CASA": "la casa",
    "CONCHA": "la concha",
    "CONEJO": "el conejo",
    "COPO": "el copo",
    "ESTRELLA": "la estrella",
    "FLOR": "la flor",
    "FOCA": "la foca",
    "GATO": "el gato",
    "HOJA": "la hoja",
    "LEON": "el león",
    "MANZANA": "la manzana",
    "PATO": "el pato",
    "PERRO": "el perro",
    "PEZ": "el pez",
    "PULPO": "el pulpo",
    "RANA": "la rana",
    "REGALO": "el regalo",
    "SETA": "la seta",
    "SOL": "el sol",
    "VELA": "la vela",
    "ZORRO": "el zorro",
    "ROSA": "la rosa",
    "UVA": "la uva",
    "PERA": "la pera",
    "ABEJA": "la abeja",
    "MACETA": "la maceta",
    "TOMATE": "el tomate",
    "GIRASOL": "el girasol",
    "LUNA": "la luna",
    "NUBE": "la nube",
    "COMETA": "el cometa",
    "GLOBO": "el globo",
    "AVION": "el avión",
    "RAYO": "el rayo",
    "ARCOIRIS": "el arcoíris",
    "NIDO": "el nido",
    "PINO": "el pino",
    "HONGO": "el hongo",
    "BUHO": "el búho",
    "MUSGO": "el musgo",
    "TRONCO": "el tronco",
    "CIERVO": "el ciervo",
    "ROBLE": "el roble",
}

# Las láminas de antes no juntan manchas: su tinta ya está cerrada.
LEGACY = set(LABELS)

LABELS.update({
    "DUNA": "la duna",
    "OASIS": "el oasis",
    "CACTUS": "el cactus",
    "CAMELLO": "el camello",
    "PALMERA": "la palmera",
    "LAGARTO": "el lagarto",
    "PIRAMIDE": "la pirámide",
    "SURICATO": "el suricato",
    "OSO": "el oso",
    "ROCA": "la roca",
    "CABRA": "la cabra",
    "AGUILA": "el águila",
    "REFUGIO": "el refugio",
    "MARMOTA": "la marmota",
    "MOCHILA": "la mochila",
    "CASCADA": "la cascada",
    "MONO": "el mono",
    "LORO": "el loro",
    "TUCAN": "el tucán",
    "TIGRE": "el tigre",
    "LIANA": "la liana",
    "PEREZOSO": "el perezoso",
    "MARIPOSA": "la mariposa",
    "CAMALEON": "el camaleón",
    "IGLU": "el iglú",
    "ORCA": "la orca",
    "MORSA": "la morsa",
    "HUSKY": "el husky",
    "TRINEO": "el trineo",
    "AURORA": "la aurora",
    "BUFANDA": "la bufanda",
    "PINGUINO": "el pingüino",
    "OVNI": "el ovni",
    "ROBOT": "el robot",
    "ALIEN": "el alien",
    "COHETE": "el cohete",
    "SATURNO": "el saturno",
    "PLANETA": "el planeta",
    "TELESCOPIO": "el telescopio",
    "ASTRONAUTA": "el astronauta",
    "DONUT": "el donut",
    "TARTA": "la tarta",
    "HELADO": "el helado",
    "GALLETA": "la galleta",
    "CARAMELO": "el caramelo",
    "PIRULETA": "la piruleta",
    "CHOCOLATE": "el chocolate",
    "MAGDALENA": "la magdalena",
    "TORRE": "la torre",
    "CORONA": "la corona",
    "DRAGON": "el dragón",
    "ESCUDO": "el escudo",
    "ESPADA": "la espada",
    "BANDERA": "la bandera",
    "PRINCESA": "la princesa",
    "CABALLERO": "el caballero",
    "GRILLO": "el grillo",
    "TREBOL": "el trébol",
    "HORMIGA": "la hormiga",
    "CARACOL": "el caracol",
    "AMAPOLA": "la amapola",
    "LIBELULA": "la libélula",
    "MARIQUITA": "la mariquita",
    "MARGARITA": "la margarita",
    "VACA": "la vaca",
    "OVEJA": "la oveja",
    "CERDO": "el cerdo",
    "GALLINA": "la gallina",
    "POLLITO": "el pollito",
    "GRANERO": "el granero",
    "TRACTOR": "el tractor",
    "MOLINO": "el molino",
    "MAGO": "el mago",
    "CARPA": "la carpa",
    "PELOTA": "la pelota",
    "PAYASO": "el payaso",
    "TAMBOR": "el tambor",
    "TRAPECIO": "el trapecio",
    "ACROBATA": "el acróbata",
    "MONOCICLO": "el monociclo",
    "TAXI": "el taxi",
    "PARQUE": "el parque",
    "FUENTE": "la fuente",
    "FAROLA": "la farola",
    "TRANVIA": "el tranvía",
    "SEMAFORO": "el semáforo",
    "BICICLETA": "la bicicleta",
    "RASCACIELOS": "el rascacielos",
    "BARCA": "la barca",
    "JUNCO": "el junco",
    "CISNE": "el cisne",
    "GARZA": "la garza",
    "TRUCHA": "la trucha",
    "CASTOR": "el castor",
    "MUELLE": "el muelle",
    "NENUFAR": "el nenúfar",
    "OLA": "la ola",
    "BOYA": "la boya",
    "CUBO": "el cubo",
    "CORAL": "el coral",
    "MEDUSA": "la medusa",
    "TIBURON": "el tiburón",
    "SOMBRILLA": "la sombrilla",
    "DINO": "el dino",
    "HUEVO": "el huevo",
    "HUESO": "el hueso",
    "FOSIL": "el fósil",
    "RAPTOR": "el raptor",
    "METEORO": "el meteoro",
    "TRICERATOPS": "el triceratops",
    "TIRANOSAURIO": "el tiranosaurio",
    "ISLA": "la isla",
    "MAPA": "el mapa",
    "COFRE": "el cofre",
    "TIMON": "el timón",
    "PIRATA": "el pirata",
    "GALEON": "el galeón",
    "BRUJULA": "la brújula",
    "COCODRILO": "el cocodrilo",
    "OLLA": "la olla",
    "PIZZA": "la pizza",
    "TETERA": "la tetera",
    "PAELLA": "la paella",
    "BATIDORA": "la batidora",
    "TOSTADORA": "la tostadora",
    "ARPA": "el arpa",
    "PIANO": "el piano",
    "RADIO": "la radio",
    "VIOLIN": "el violín",
    "SAXOFON": "el saxofón",
    "GUITARRA": "la guitarra",
    "ACORDEON": "el acordeón",
    "AURICULARES": "los auriculares",
    "BOTA": "la bota",
    "CASCO": "el casco",
    "DIANA": "la diana",
    "TROFEO": "el trofeo",
    "CANASTA": "la canasta",
    "RAQUETA": "la raqueta",
    "PATINETA": "la patineta",
    "ZAPATILLA": "la zapatilla",
    "TREN": "el tren",
    "MOTO": "la moto",
    "GRUA": "la grúa",
    "CAMION": "el camión",
    "AUTOBUS": "el autobús",
    "SUBMARINO": "el submarino",
    "HELICOPTERO": "el helicóptero",
    "SETO": "el seto",
    "POZO": "el pozo",
    "BANCO": "el banco",
    "GNOMO": "el gnomo",
    "LAVANDA": "la lavanda",
    "COLUMPIO": "el columpio",
    "REGADERA": "la regadera",
    "INVERNADERO": "el invernadero",
    "LANA": "la lana",
    "GORRO": "el gorro",
    "NIEVE": "la nieve",
    "MUNECO": "el muñeco",
    "ESTUFA": "la estufa",
    "GUANTES": "los guantes",
    "CHIMENEA": "la chimenea",
    "QUITANIEVES": "el quitanieves",
    "LAVA": "la lava",
    "FUEGO": "el fuego",
    "FENIX": "el fénix",
    "GEISER": "el géiser",
    "VOLCAN": "el volcán",
    "CRISTAL": "el cristal",
    "ANTORCHA": "la antorcha",
    "DIAMANTE": "el diamante",
    "COPA": "la copa",
    "DISCO": "el disco",
    "LUCES": "las luces",
    "PINATA": "la piñata",
    "CARETA": "la careta",
    "CORNETA": "la corneta",
    "PALOMITAS": "las palomitas",
    "MATASUEGRAS": "el matasuegras",
    "AJO": "el ajo",
    "MAIZ": "el maíz",
    "FRESA": "la fresa",
    "CARRO": "el carro",
    "SANDIA": "la sandía",
    "PUESTO": "el puesto",
    "BALANZA": "la balanza",
    "ZANAHORIA": "la zanahoria",
})


def flood(mask: np.ndarray) -> tuple[np.ndarray, list[int], list[bool]]:
    """Etiqueta componentes 4-conexas. Devuelve etiquetas, áreas y si tocan el borde."""
    height, width = mask.shape
    labels = np.zeros((height, width), np.int32)
    areas = [0]
    touches = [False]
    current = 0
    for y in range(height):
        row = mask[y]
        lab = labels[y]
        for x in range(width):
            if not row[x] or lab[x]:
                continue
            current += 1
            stack = [(y, x)]
            lab[x] = current
            area = 0
            border = False
            while stack:
                cy, cx = stack.pop()
                area += 1
                if cy == 0 or cx == 0 or cy == height - 1 or cx == width - 1:
                    border = True
                if cy > 0 and mask[cy - 1, cx] and labels[cy - 1, cx] == 0:
                    labels[cy - 1, cx] = current
                    stack.append((cy - 1, cx))
                if cy + 1 < height and mask[cy + 1, cx] and labels[cy + 1, cx] == 0:
                    labels[cy + 1, cx] = current
                    stack.append((cy + 1, cx))
                if cx > 0 and mask[cy, cx - 1] and labels[cy, cx - 1] == 0:
                    labels[cy, cx - 1] = current
                    stack.append((cy, cx - 1))
                if cx + 1 < width and mask[cy, cx + 1] and labels[cy, cx + 1] == 0:
                    labels[cy, cx + 1] = current
                    stack.append((cy, cx + 1))
            areas.append(area)
            touches.append(border)
    return labels, areas, touches


def remove_small_ink(ink: np.ndarray, min_area: int) -> np.ndarray:
    labels, areas, _touches = flood(ink)
    keep = np.zeros(len(areas), dtype=bool)
    for index, area in enumerate(areas):
        keep[index] = area >= min_area
    keep[0] = False
    return keep[labels]


def close_ink(ink: np.ndarray, size: int) -> np.ndarray:
    image = Image.fromarray(ink.astype(np.uint8) * 255)
    closed = image.filter(ImageFilter.MaxFilter(size)).filter(ImageFilter.MinFilter(size))
    return np.asarray(closed) > 127


def prepare_mask(path: Path) -> np.ndarray:
    gray = np.asarray(Image.open(path).convert("L"))
    ink = gray < THRESHOLD
    ys, xs = np.nonzero(ink)
    if len(ys) == 0:
        raise SystemExit(f"{path.name}: no hay línea negra")
    pad = 10
    y0 = max(0, int(ys.min()) - pad)
    x0 = max(0, int(xs.min()) - pad)
    y1 = min(ink.shape[0], int(ys.max()) + pad + 1)
    x1 = min(ink.shape[1], int(xs.max()) + pad + 1)
    crop = np.pad(ink[y0:y1, x0:x1], 6, constant_values=False)
    height, width = crop.shape
    scale = LONG_SIDE / max(height, width)
    nw = max(2, int(round(width * scale)))
    nh = max(2, int(round(height * scale)))
    resized = Image.fromarray(crop.astype(np.uint8) * 255).resize((nw, nh), Image.Resampling.BOX)
    mask = np.asarray(resized) > 127
    mask = close_ink(mask, CLOSE)
    mask = remove_small_ink(mask, MIN_INK)
    mask[0, :] = False
    mask[-1, :] = False
    mask[:, 0] = False
    mask[:, -1] = False
    return mask


def zones_from(ink: np.ndarray) -> tuple[np.ndarray, int, float]:
    white = ~ink
    labels, areas, touches = flood(white)
    keep = []
    for index, area in enumerate(areas):
        if index == 0 or touches[index] or area < MIN_REGION:
            continue
        keep.append((area, index))
    keep.sort(reverse=True)
    keep = keep[:254]
    mapping = np.zeros(len(areas), np.uint8)
    for new_id, (_area, old) in enumerate(keep, start=1):
        mapping[old] = new_id
    out = mapping[labels]
    paintable = float(out.astype(bool).mean()) if out.size else 0
    return out, len(keep), paintable


def save_line(ink: np.ndarray, path: Path) -> None:
    height, width = ink.shape
    line = np.zeros((height, width, 4), np.uint8)
    line[ink, 0] = 0x2C
    line[ink, 1] = 0x24
    line[ink, 2] = 0x1C
    line[ink, 3] = 255
    Image.fromarray(line, "RGBA").save(path, optimize=True)


# Láminas nuevas. Las de antes no se tocan: su tinta ya está cerrada.
NEW_ART = {
    "ROSA", "UVA", "PERA", "ABEJA", "MACETA", "TOMATE", "GIRASOL",
    "LUNA", "NUBE", "COMETA", "GLOBO", "AVION", "RAYO", "ARCOIRIS",
    "NIDO", "PINO", "HONGO", "BUHO", "MUSGO", "TRONCO", "CIERVO", "ROBLE",
}
# Semillas, el tramado de la bellota y las franjas del globo sí se pintan.
KEEP_SPECKS = {"GIRASOL", "ROBLE"}
SPECK_AREA = 180


def absorb_specks(name: str, ink: np.ndarray, zone: np.ndarray) -> tuple[np.ndarray, np.ndarray, int]:
    """Junta las manchas minúsculas con la zona de al lado, o las tapa con tinta.

    Así el jugador no tiene que rellenar un punto de pocos píxeles. Las
    semillas, el tramado y las rayas se quedan como zonas.
    """
    if name in LEGACY or name in KEEP_SPECKS:
        return ink, zone, int(zone.max()) if zone.size else 0
    limit = 140 if name == "GLOBO" else SPECK_AREA
    zone = zone.copy()
    ink = ink.copy()
    height, width = zone.shape
    while True:
        ids, areas = np.unique(zone, return_counts=True)
        area_of = {int(i): int(a) for i, a in zip(ids, areas) if int(i) != 0}
        small = [i for i, area in area_of.items() if area < limit]
        if not small:
            break
        small.sort(key=lambda i: area_of[i])
        progressed = False
        for sid in small:
            if area_of.get(sid, 0) <= 0 or area_of[sid] >= limit:
                continue
            mask = zone == sid
            counts: dict[int, int] = {}
            ys, xs = np.nonzero(mask)
            for y, x in zip(ys.tolist(), xs.tolist()):
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny = y + dy
                    nx = x + dx
                    if ny < 0 or nx < 0 or ny >= height or nx >= width:
                        continue
                    nid = int(zone[ny, nx])
                    if nid == 0 or nid == sid:
                        continue
                    counts[nid] = counts.get(nid, 0) + 1
            if not counts:
                ink[mask] = True
                zone[mask] = 0
            else:
                big = [nid for nid in counts if area_of.get(nid, 0) >= limit]
                pool = big or list(counts)
                target = max(pool, key=lambda nid: (counts[nid], area_of.get(nid, 0)))
                zone[mask] = target
                area_of[target] = area_of.get(target, 0) + area_of[sid]
            area_of[sid] = 0
            progressed = True
        if not progressed:
            break
    kept = [i for i in np.unique(zone).tolist() if i != 0]
    mapping = np.zeros(int(zone.max()) + 1 if zone.size else 1, np.uint8)
    for new_id, old in enumerate(kept, start=1):
        mapping[old] = new_id
    return ink, mapping[zone], len(kept)


def label_for(name: str) -> str:
    if name in LABELS:
        return LABELS[name]
    return f"el {name.lower()}"


def main() -> None:
    sources = sorted(SRC.glob("*.jpg"))
    if not sources:
        raise SystemExit(f"No hay JPG en {SRC}. Deja uno por palabra, por ejemplo dibujos/GATO.jpg")
    OUT.mkdir(parents=True, exist_ok=True)
    drawings = {}
    print(f"{'palabra':<12} {'px':>12} {'zonas':>6} {'pinta':>7}")
    for path in sources:
        name = path.stem.upper()
        ink = prepare_mask(path)
        zone, count, paintable = zones_from(ink)
        if count < 3 or paintable < 0.12:
            # Segundo cierre, un poco más amplio, solo si el contorno se escapaba.
            wider = close_ink(ink, 3)
            wider = remove_small_ink(wider, MIN_INK)
            wider[0, :] = False
            wider[-1, :] = False
            wider[:, 0] = False
            wider[:, -1] = False
            zone2, count2, paintable2 = zones_from(wider)
            if count2 >= 3 and paintable2 >= paintable:
                ink, zone, count, paintable = wider, zone2, count2, paintable2
        if count < 3:
            raise SystemExit(f"{name}: solo {count} zonas. Revisa que el contorno cierre.")
        if paintable < 0.08:
            raise SystemExit(f"{name}: el color se escapa al fondo (área {paintable:.0%}).")
        ink, zone, count = absorb_specks(name, ink, zone)
        paintable = float(zone.astype(bool).mean()) if zone.size else 0
        if count < 3:
            raise SystemExit(f"{name}: solo {count} zonas tras quitar las manchas.")
        height, width = ink.shape
        save_line(ink, OUT / f"{name}.png")
        Image.fromarray(zone, "L").save(OUT / f"{name}.zonas.png", optimize=True)
        drawings[name] = {
            "label": label_for(name),
            "image": f"dibujos/{name}.png",
            "zones": f"dibujos/{name}.zonas.png",
            "width": width,
            "height": height,
            "regionCount": count,
        }
        print(f"{name:<12} {width:>5}×{height:<5} {count:>6} {paintable:>6.0%}")
    body = json.dumps(drawings, ensure_ascii=False, indent=2)
    MANIFEST.write_text(
        "/** Generado por scripts/procesar-dibujos.py. No lo edites a mano. */\n"
        f"export const DRAWINGS = {body};\n",
        encoding="utf-8",
    )
    print(f"{len(drawings)} dibujos en {OUT}")


if __name__ == "__main__":
    main()
