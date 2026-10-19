#!/usr/bin/env python3
"""Añade la silueta de cada lámina al manifiesto, sin volver a dibujar.

Lee el PNG ya recortado (línea con transparencia), inunda el exterior
y guarda una rejilla de 24×24: 1 = interior de la forma.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "dibujos"
MANIFEST = ROOT / "src" / "drawings-manifest.js"
COVER = 24
INK = 96


def exterior(alpha: np.ndarray) -> np.ndarray:
    height, width = alpha.shape
    seen = np.zeros((height, width), dtype=bool)
    stack = []
    for x in range(width):
        if not alpha[0, x]:
            stack.append((0, x))
        if not alpha[height - 1, x]:
            stack.append((height - 1, x))
    for y in range(height):
        if not alpha[y, 0]:
            stack.append((y, 0))
        if not alpha[y, width - 1]:
            stack.append((y, width - 1))
    while stack:
        y, x = stack.pop()
        if y < 0 or x < 0 or y >= height or x >= width or seen[y, x] or alpha[y, x]:
            continue
        seen[y, x] = True
        stack.append((y - 1, x))
        stack.append((y + 1, x))
        stack.append((y, x - 1))
        stack.append((y, x + 1))
    return seen


def ink_of(line_path: Path, zone_path: Path) -> str:
    """Línea más las zonas interiores, a 96×96. No es el rectángulo."""
    line = Image.open(line_path).convert("RGBA")
    zone = Image.open(zone_path).convert("L")
    if zone.size != line.size:
        zone = zone.resize(line.size, Image.Resampling.NEAREST)
    line_a = np.asarray(line)[:, :, 3] > 16
    zone_a = np.asarray(zone) > 0
    filled = line_a | zone_a
    small = np.array(
        Image.fromarray(filled.astype(np.uint8) * 255).resize((INK, INK), Image.Resampling.BOX)
    )
    return "".join("1" if value >= 18 else "0" for value in small.flatten())


def cover_of(path: Path) -> str:
    image = Image.open(path).convert("RGBA")
    alpha = np.asarray(image)[:, :, 3] > 16
    outside = exterior(alpha)
    inside = ~outside
    small = np.array(
        Image.fromarray(inside.astype(np.uint8) * 255).resize((COVER, COVER), Image.Resampling.BOX)
    )
    return "".join("1" if value >= 28 else "0" for value in small.flatten())


def main() -> None:
    text = MANIFEST.read_text(encoding="utf-8")
    start = text.index("{")
    end = text.rindex("}") + 1
    drawings = json.loads(text[start:end])
    for name, entry in drawings.items():
        png = OUT / f"{name}.png"
        zones = OUT / f"{name}.zonas.png"
        bits = cover_of(png)
        entry["cover"] = bits
        entry["ink"] = ink_of(png, zones)
        filled = bits.count("1")
        inked = entry["ink"].count("1")
        print(f"{name:<12} {entry['width']:>4}×{entry['height']:<4} interior {filled:>3}/{COVER * COVER} tinta {inked:>4}/{INK * INK}")
    body = json.dumps(drawings, ensure_ascii=False, indent=2)
    MANIFEST.write_text(
        "/** Generado por scripts/procesar-dibujos.py y scripts/siluetas.py. No lo edites a mano. */\n"
        f"export const DRAWINGS = {body};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
