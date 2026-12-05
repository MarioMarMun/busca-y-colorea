#!/usr/bin/env python3
"""Pinta las láminas del mapa con la paleta de su capítulo.

No toca el dibujo de la sopa. Sale una pegatina suave: zonas de color
y la línea negra encima, el fondo de fuera transparente.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "dibujos"
OUT = ROOT / "public" / "mapas"

PALETTES = {
    "animales": ["#F0A08A", "#F6C453", "#7EBE6A", "#F3C4A6", "#CDB6E6", "#F7E4C4"],
    "mar": ["#5EBFCB", "#F3C08A", "#F6D56A", "#7FCFBE", "#F2A3B8", "#D5EEF6"],
    "otono": ["#E08A3C", "#E7B04A", "#C45A3A", "#8FB56A", "#E8C48A", "#F6E0C0"],
    "navidad": ["#6FAE78", "#EF8FB0", "#F6D56A", "#7EB6D8", "#F4EFE4", "#E7C4A0"],
}

STICKERS = {
    "animales": ["CONEJO", "FLOR", "PATO", "RANA"],
    "mar": ["PEZ", "CONCHA", "BALLENA", "CANGREJO", "PULPO"],
    "otono": ["HOJA", "CALABAZA", "BELLOTA", "SETA", "MANZANA"],
    "navidad": ["COPO", "CAMPANA", "ESTRELLA", "REGALO", "VELA", "ARBOL"],
}


def rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16)


# La masa grande lleva el color del objeto. El resto (hoja, lazo, adorno)
# usa otros tonos de la misma paleta. Así la manzana no sale verde.
SPECS = {
    ("otono", "MANZANA"): {"big": 0.10, "body": ["#C45A3A", "#E08A3C"], "accent": ["#8FB56A", "#E7B04A", "#E8C48A", "#F6E0C0"]},
    ("otono", "CALABAZA"): {"big": 0.065, "body": ["#E08A3C", "#E7B04A", "#C45A3A"], "accent": ["#8FB56A", "#E8C48A", "#F6E0C0"]},
    ("otono", "HOJA"): {"big": 0.08, "body": ["#E08A3C", "#C45A3A", "#E7B04A"], "accent": ["#8FB56A", "#E8C48A", "#F6E0C0"]},
    ("otono", "SETA"): {"kind": "seta"},
    ("otono", "BELLOTA"): {"kind": "bellota"},
    ("navidad", "ARBOL"): {"kind": "tree"},
    ("navidad", "ESTRELLA"): {"big": 0.08, "body": ["#F6D56A", "#E7C4A0"], "accent": ["#EF8FB0", "#7EB6D8", "#F4EFE4", "#6FAE78"]},
    ("navidad", "CAMPANA"): {"big": 0.03, "body": ["#F6D56A", "#E7C4A0"], "accent": ["#EF8FB0", "#7EB6D8", "#F4EFE4"]},
    ("navidad", "REGALO"): {"big": 0.03, "body": ["#EF8FB0", "#F6D56A", "#7EB6D8"], "accent": ["#6FAE78", "#F4EFE4", "#E7C4A0"]},
    ("navidad", "VELA"): {"big": 0.06, "body": ["#F4EFE4", "#E7C4A0"], "accent": ["#F6D56A", "#EF8FB0", "#7EB6D8"]},
    ("navidad", "COPO"): {"big": 0.10, "body": ["#7EB6D8", "#F4EFE4"], "accent": ["#EF8FB0", "#F6D56A", "#6FAE78"]},
    ("animales", "CONEJO"): {"big": 0.05, "body": ["#F3C4A6", "#F0A08A", "#F7E4C4"], "accent": ["#F6C453", "#7EBE6A", "#CDB6E6"]},
    ("animales", "FLOR"): {"big": 0.03, "body": ["#F0A08A", "#CDB6E6", "#F6C453", "#F7E4C4"], "accent": ["#7EBE6A", "#F3C4A6"]},
    ("animales", "PATO"): {"big": 0.08, "body": ["#F6C453", "#F0A08A", "#F7E4C4"], "accent": ["#7EBE6A", "#F3C4A6", "#CDB6E6"]},
    ("animales", "RANA"): {"big": 0.08, "body": ["#7EBE6A", "#F7E4C4"], "accent": ["#F6C453", "#F0A08A", "#CDB6E6"]},
    ("mar", "PEZ"): {"big": 0.08, "body": ["#5EBFCB", "#7FCFBE", "#D5EEF6"], "accent": ["#F2A3B8", "#F6D56A", "#F3C08A"]},
    ("mar", "CONCHA"): {"big": 0.08, "body": ["#F3C08A", "#F6D56A", "#D5EEF6"], "accent": ["#5EBFCB", "#F2A3B8", "#7FCFBE"]},
    ("mar", "BALLENA"): {"big": 0.06, "body": ["#5EBFCB", "#7FCFBE", "#D5EEF6"], "accent": ["#F3C08A", "#F6D56A", "#F2A3B8"]},
    ("mar", "CANGREJO"): {"big": 0.05, "body": ["#F2A3B8", "#F3C08A"], "accent": ["#5EBFCB", "#F6D56A", "#7FCFBE"]},
    ("mar", "PULPO"): {"big": 0.10, "body": ["#F2A3B8", "#7FCFBE"], "accent": ["#5EBFCB", "#F6D56A", "#F3C08A", "#D5EEF6"]},
}


def zone_stats(zones: np.ndarray) -> list[tuple[int, int, int, int]]:
    stats = []
    for zone_id in range(1, int(zones.max()) + 1):
        ys, xs = np.where(zones == zone_id)
        if len(xs) == 0:
            continue
        stats.append((int(len(xs)), zone_id, int(xs.mean()), int(ys.mean())))
    stats.sort(reverse=True)
    return stats


def color_of(book: str, name: str, zones: np.ndarray) -> dict[int, str]:
    stats = zone_stats(zones)
    total = sum(item[0] for item in stats) or 1
    spec = SPECS[(book, name)]
    kind = spec.get("kind")
    if kind == "bellota":
        colors = {}
        for area, zone_id, cx, cy in stats:
            if area > 0.20 * total:
                colors[zone_id] = "#E8C48A"
            elif cx > 640 or cy < 220:
                colors[zone_id] = "#8FB56A" if area > 0.02 * total else "#E7B04A"
            else:
                colors[zone_id] = ("#C45A3A", "#E08A3C", "#E7B04A")[zone_id % 3]
        return colors
    if kind == "seta":
        colors = {}
        accents = ["#E7B04A", "#E08A3C", "#E8C48A", "#8FB56A"]
        accent_i = 0
        for area, zone_id, cx, cy in stats:
            if cy < 300 and area > 0.04 * total:
                colors[zone_id] = "#C45A3A"
            elif cy >= 300 and area > 0.10 * total and 200 < cx < 520:
                colors[zone_id] = "#F6E0C0"
            elif area > 0.04 * total:
                colors[zone_id] = "#8FB56A"
            else:
                colors[zone_id] = accents[accent_i % len(accents)]
                accent_i += 1
        return colors
    if kind == "tree":
        colors = {}
        accents = ["#EF8FB0", "#F6D56A", "#7EB6D8", "#F4EFE4"]
        accent_i = 0
        for area, zone_id, cx, cy in stats:
            if cy > 760 and area > 0.03 * total:
                colors[zone_id] = "#E7C4A0"
            elif area > 0.03 * total:
                colors[zone_id] = "#6FAE78"
            else:
                colors[zone_id] = accents[accent_i % len(accents)]
                accent_i += 1
        return colors
    colors = {}
    body_i = 0
    accent_i = 0
    body = spec["body"]
    accent = spec["accent"]
    for area, zone_id, _cx, _cy in stats:
        if area >= spec["big"] * total:
            colors[zone_id] = body[body_i % len(body)]
            body_i += 1
        else:
            colors[zone_id] = accent[accent_i % len(accent)]
            accent_i += 1
    return colors


def paint(book: str, name: str) -> None:
    line = Image.open(SRC / f"{name}.png").convert("RGBA")
    zones = np.asarray(Image.open(SRC / f"{name}.zonas.png"))
    if zones.shape != (line.height, line.width):
        raise SystemExit(f"{name}: la zona no coincide con la línea")
    chosen = color_of(book, name, zones)
    out = np.zeros((line.height, line.width, 4), np.uint8)
    for zone_id, color in chosen.items():
        mask = zones == zone_id
        out[mask, 0:3] = rgb(color)
        out[mask, 3] = 255
    ink = np.asarray(line)
    mark = ink[:, :, 3] > 16
    out[mark] = ink[mark]
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{book}-{name}.png"
    Image.fromarray(out, "RGBA").save(path, optimize=True)
    print(f"{book}-{name} {line.width}×{line.height}")


def main() -> None:
    for book, names in STICKERS.items():
        for name in names:
            paint(book, name)


if __name__ == "__main__":
    main()
