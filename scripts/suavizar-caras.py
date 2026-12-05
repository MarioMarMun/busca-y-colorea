#!/usr/bin/env python3
"""Baja un poco el tono kawaii de las láminas ya aprobadas.

No redibuja. Quita la cara (ojos, boca, mejillas, cejas) de los objetos
y encoge los ojos grandes de los animales, dejando el resto del trazo igual.
Si no hay una pareja de ojos clara, la lámina se queda como está.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "dibujos"

OBJECTS = {
    "ARBOL",
    "BELLOTA",
    "CALABAZA",
    "CAMPANA",
    "CASA",
    "CONCHA",
    "COPO",
    "ESTRELLA",
    "FLOR",
    "HOJA",
    "MANZANA",
    "REGALO",
    "SETA",
    "SOL",
    "VELA",
}

ANIMALS = {
    "ARDILLA",
    "BALLENA",
    "CABALLO",
    "CANGREJO",
    "CONEJO",
    "FOCA",
    "GATO",
    "LEON",
    "PATO",
    "PERRO",
    "PEZ",
    "PULPO",
    "RANA",
    "ZORRO",
}

INK = 80
EYE_SCALE = 0.62


def label_ink(ink: np.ndarray, min_n: int = 40):
    height, width = ink.shape
    labels = np.zeros((height, width), np.int32)
    comps = []
    ys, xs = np.nonzero(ink)
    current = 0
    for y, x in zip(ys, xs):
        if labels[y, x]:
            continue
        current += 1
        stack = [(y, x)]
        labels[y, x] = current
        count = 0
        x0 = x1 = x
        y0 = y1 = y
        while stack:
            cy, cx = stack.pop()
            count += 1
            x0 = min(x0, cx)
            x1 = max(x1, cx)
            y0 = min(y0, cy)
            y1 = max(y1, cy)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < height and 0 <= nx < width and ink[ny, nx] and labels[ny, nx] == 0:
                    labels[ny, nx] = current
                    stack.append((ny, nx))
        if count < min_n:
            labels[labels == current] = 0
            current -= 1
            continue
        comps.append(
            {
                "id": current,
                "n": count,
                "x0": x0,
                "y0": y0,
                "x1": x1,
                "y1": y1,
                "cx": (x0 + x1) / 2,
                "cy": (y0 + y1) / 2,
                "w": x1 - x0 + 1,
                "h": y1 - y0 + 1,
            }
        )
    comps.sort(key=lambda item: item["n"], reverse=True)
    return labels, comps


def eye_like(comp):
    if comp["w"] < 28 or comp["h"] < 28:
        return False
    if comp["w"] > 105 or comp["h"] > 115:
        return False
    aspect = comp["w"] / comp["h"]
    if aspect < 0.72 or aspect > 1.45:
        return False
    if comp["n"] / (comp["w"] * comp["h"]) < 0.34:
        return False
    return True


def ink_box(comps):
    x0 = min(comp["x0"] for comp in comps)
    y0 = min(comp["y0"] for comp in comps)
    x1 = max(comp["x1"] for comp in comps)
    y1 = max(comp["y1"] for comp in comps)
    return x0, y0, x1, y1


def eye_pairs(comps, box, low=0.78):
    x0, y0, x1, y1 = box
    width = max(1, x1 - x0 + 1)
    height = max(1, y1 - y0 + 1)
    cands = [comp for comp in comps[1:] if eye_like(comp)]
    found = []
    used = set()
    cands.sort(key=lambda item: item["n"], reverse=True)
    for index, left in enumerate(cands):
        if left["id"] in used:
            continue
        best = None
        for right in cands[index + 1 :]:
            if right["id"] in used:
                continue
            ratio = left["n"] / right["n"]
            if ratio < 0.72 or ratio > 1.38:
                continue
            if abs(left["cy"] - right["cy"]) > 0.42 * max(left["h"], right["h"]) + 10:
                continue
            gap = abs(left["cx"] - right["cx"])
            average = (left["w"] + right["w"]) / 2
            if gap < average * 1.15 or gap > average * 3.8:
                continue
            mid_x = (left["cx"] + right["cx"]) / 2
            mid_y = (left["cy"] + right["cy"]) / 2
            if not (x0 + width * 0.1 <= mid_x <= x1 - width * 0.1):
                continue
            if not (y0 + height * 0.05 <= mid_y <= y0 + height * low):
                continue
            score = left["n"] + right["n"]
            if best is None or score > best[0]:
                best = (score, left, right)
        if best:
            used.add(best[1]["id"])
            used.add(best[2]["id"])
            found.append((best[1], best[2]))
    return found[:2]


def between(comp, left, right):
    lo = min(left["cx"], right["cx"])
    hi = max(left["cx"], right["cx"])
    return lo - 8 <= comp["cx"] <= hi + 8


def face_ids(comps, pair):
    left, right = pair
    ids = {left["id"], right["id"]}
    eye_bottom = max(left["y1"], right["y1"])
    eye_top = min(left["y0"], right["y0"])
    eye_h = max(left["h"], right["h"])
    span_left = min(left["x0"], right["x0"]) - eye_h * 0.8
    span_right = max(left["x1"], right["x1"]) + eye_h * 0.8
    for comp in comps[1:]:
        if comp["id"] in ids:
            continue
        if comp["n"] > max(left["n"], right["n"]) * 0.85:
            continue
        # Pupila o brillo dentro del ojo.
        if (
            left["x0"] - 4 <= comp["cx"] <= left["x1"] + 4
            and left["y0"] - 4 <= comp["cy"] <= left["y1"] + 4
        ) or (
            right["x0"] - 4 <= comp["cx"] <= right["x1"] + 4
            and right["y0"] - 4 <= comp["cy"] <= right["y1"] + 4
        ):
            ids.add(comp["id"])
            continue
        # Boca, bajo el hueco de los ojos.
        if (
            between(comp, left, right)
            and eye_bottom - 6 <= comp["cy"] <= eye_bottom + eye_h * 0.95
            and comp["w"] < abs(left["cx"] - right["cx"]) * 0.95
            and comp["h"] < eye_h * 0.9
        ):
            ids.add(comp["id"])
            continue
        # Mejillas a los lados.
        if (
            eye_top - 4 <= comp["cy"] <= eye_bottom + eye_h * 0.55
            and span_left <= comp["cx"] <= span_right
            and comp["n"] < min(left["n"], right["n"]) * 0.45
            and comp["w"] < max(left["w"], right["w"]) * 0.95
        ):
            ids.add(comp["id"])
            continue
        # Cejas, justo encima.
        if (
            eye_top - eye_h * 0.45 <= comp["cy"] <= eye_top + 6
            and span_left <= comp["cx"] <= span_right
            and comp["h"] < eye_h * 0.45
            and comp["n"] < min(left["n"], right["n"]) * 0.35
        ):
            ids.add(comp["id"])
    return ids


def dilate(mask: np.ndarray, radius: int) -> np.ndarray:
    image = Image.fromarray(mask.astype(np.uint8) * 255)
    size = radius * 2 + 1
    from PIL import ImageFilter

    return np.asarray(image.filter(ImageFilter.MaxFilter(size))) > 127


def erase(gray: np.ndarray, labels: np.ndarray, ids, outline_id: int) -> np.ndarray:
    selected = np.isin(labels, list(ids))
    fringe = dilate(selected, 2) & (labels != outline_id) & (gray < 235)
    # No comer el contorno grande.
    fringe &= labels != outline_id
    out = gray.copy()
    out[fringe] = 255
    return out


def stamp_smaller(source: np.ndarray, cleaned: np.ndarray, labels: np.ndarray, ids) -> np.ndarray:
    """Encoge un ojo usando el recorte original y lo deja en el hueco ya limpio."""
    selected = np.isin(labels, list(ids))
    if not selected.any():
        return cleaned
    ys, xs = np.nonzero(selected)
    pad = 2
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(source.shape[1] - 1, int(xs.max()) + pad)
    y1 = min(source.shape[0] - 1, int(ys.max()) + pad)
    patch = source[y0 : y1 + 1, x0 : x1 + 1]
    new_w = max(8, int(round(patch.shape[1] * EYE_SCALE)))
    new_h = max(8, int(round(patch.shape[0] * EYE_SCALE)))
    small = np.asarray(Image.fromarray(patch).resize((new_w, new_h), Image.Resampling.LANCZOS))
    dest_x = x0 + (patch.shape[1] - new_w) // 2
    dest_y = y0 + (patch.shape[0] - new_h) // 2
    ink = small < 230
    region = cleaned[dest_y : dest_y + new_h, dest_x : dest_x + new_w]
    region[ink] = small[ink]
    cleaned[dest_y : dest_y + new_h, dest_x : dest_x + new_w] = region
    return cleaned


def soften(path: Path) -> str:
    name = path.stem.upper()
    image = Image.open(path).convert("L")
    gray = np.asarray(image)
    ink = gray < INK
    labels, comps = label_ink(ink)
    if not comps:
        return "sin trazo"
    box = ink_box(comps)
    pairs = eye_pairs(comps, box, low=0.9 if name in OBJECTS else 0.74)
    if not pairs:
        return "original"
    outline_id = comps[0]["id"]
    edited = gray
    if name in OBJECTS:
        ids = set()
        for pair in pairs:
            ids |= face_ids(comps, pair)
        edited = erase(gray, labels, ids, outline_id)
        note = f"sin cara ({len(ids)} trazos)"
    elif name in ANIMALS:
        groups = []
        for pair in pairs:
            for eye in pair:
                group = {eye["id"]}
                for comp in comps[1:]:
                    if comp["id"] == eye["id"]:
                        continue
                    if (
                        eye["x0"] - 6 <= comp["cx"] <= eye["x1"] + 6
                        and eye["y0"] - 6 <= comp["cy"] <= eye["y1"] + 6
                        and comp["n"] < eye["n"]
                    ):
                        group.add(comp["id"])
                groups.append(group)
        all_ids = set().union(*groups)
        edited = erase(gray, labels, all_ids, outline_id)
        for group in groups:
            edited = stamp_smaller(gray, edited, labels, group)
        note = f"ojos más pequeños ({len(pairs)} pareja{'s' if len(pairs) != 1 else ''})"
    else:
        return "original"
    changed = int(np.count_nonzero(edited != gray))
    if changed == 0:
        return "original"
    Image.fromarray(edited).save(path, quality=97, subsampling=0)
    return f"{note}, {changed} px"


def main() -> None:
    dry = "--dry" in sys.argv
    for path in sorted(SRC.glob("*.jpg")):
        if dry:
            name = path.stem.upper()
            gray = np.asarray(Image.open(path).convert("L"))
            labels, comps = label_ink(gray < INK)
            pairs = eye_pairs(comps, ink_box(comps), low=0.9 if name in OBJECTS else 0.74) if comps else []
            kind = "objeto" if name in OBJECTS else "animal"
            if not pairs:
                print(f"{name:<12} {kind:<8} original")
                continue
            extra = 0
            if name in OBJECTS:
                ids = set()
                for pair in pairs:
                    ids |= face_ids(comps, pair)
                extra = len(ids)
            print(
                f"{name:<12} {kind:<8} parejas={len(pairs)} "
                f"ojos={pairs[0][0]['w']}x{pairs[0][0]['h']}@{pairs[0][0]['cy']:.0f} "
                f"trazos={extra or 'ojos'}"
            )
        else:
            print(f"{path.stem.upper():<12} {soften(path)}")


if __name__ == "__main__":
    main()
