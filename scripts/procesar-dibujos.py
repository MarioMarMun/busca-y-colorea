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
}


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
