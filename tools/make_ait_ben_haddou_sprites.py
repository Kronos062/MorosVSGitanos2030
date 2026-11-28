"""Generate the earthen ksar atlas for Aït Ben Haddou, the tenth map."""

import json
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageOps


SPRITES = Path(__file__).resolve().parents[1] / "public" / "assets" / "sprites"
WORLD = "worlds/ait_ben_haddou"
SIZE = 32
SAND = "#aa8065"
CLAY = "#a66f53"
LIME = "#d5aa7d"
SUN = "#bf8e66"
DARK = "#684a44"
SHADE = "#835647"
ROCK = "#664f50"
LEAF = "#61775b"
SHADOW = (55, 37, 42, 125)


def save(name, image):
    relative = f"{WORLD}/{name}.png"
    path = SPRITES / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, optimize=True)
    return relative


def courtyard(seed, paving=False):
    rng = Random(seed)
    image = Image.new("RGB", (SIZE, SIZE), SAND)
    draw = ImageDraw.Draw(image)
    for _ in range(22):
        x, y = rng.randrange(28), rng.randrange(32)
        draw.line((x, y, x + rng.randrange(1, 4), y),
                  fill=rng.choice(("#a27a62", "#ae8468", "#b5896b", "#a88166")))
    for _ in range(3):
        x, y = rng.randrange(2, 28), rng.randrange(2, 29)
        draw.line((x, y, x + 3, y), fill="#96725e")
        draw.point((x + 1, y - 1), fill="#b89271")
    if paving:
        for x, y in ((4, 6), (13, 5), (20, 9), (10, 13), (17, 15), (24, 17), (12, 22)):
            draw.line((x, y + 2, x + 4, y + 2), fill="#98715b")
            draw.line((x + 1, y, x + 3, y), fill="#bd9574")
            draw.line((x, y + 1, x + 4, y + 1), fill="#b0886e")
    return image


def valley(seed):
    rng = Random(seed)
    image = Image.new("RGB", (SIZE, SIZE), ROCK)
    draw = ImageDraw.Draw(image)
    for _ in range(22):
        x, y = rng.randrange(27), rng.randrange(3, 30)
        length = rng.randrange(2, 6)
        draw.line((x, y, x + length, y + length // 4),
                  fill=rng.choice(("#705752", "#775a53", "#634b4c", "#6d5551")))
    for _ in range(2):
        x, y = rng.randrange(3, 26), rng.randrange(3, 28)
        draw.polygon(((x, y + 1), (x + 2, y - 1), (x + 4, y), (x + 5, y + 2)),
                     fill="#7e6056")
        draw.point((x + 2, y - 1), fill="#8b6a5c")
    return image


def wall(corner=False):
    image = courtyard(9).convert("RGBA")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 31, 1), fill=(0, 0, 0, 0))
    draw.rectangle((0, 2, 31, 14), fill=DARK)
    draw.rectangle((0, 5, 31, 11), fill=CLAY)
    draw.line((0, 5, 31, 5), fill=SUN)
    for x in (0, 8, 16, 24):
        draw.rectangle((x, 2, x + 4, 5), fill=SUN)
        draw.line((x, 2, x + 4, 2), fill=LIME)
        draw.rectangle((x + 4, 8, x + 5, 9), fill=SHADE)
    draw.line((0, 12, 31, 12), fill="#aa795b")
    if corner:
        draw.rectangle((0, 0, 1, 31), fill=(0, 0, 0, 0))
        draw.rectangle((2, 2, 14, 31), fill=DARK)
        draw.rectangle((5, 5, 11, 31), fill=CLAY)
        draw.line((5, 5, 5, 31), fill=SUN)
        for y in (8, 16, 24):
            draw.rectangle((2, y, 5, y + 4), fill=SUN)
            draw.line((2, y, 2, y + 4), fill=LIME)
        draw.rectangle((2, 2, 13, 12), fill=SUN)
        draw.rectangle((3, 3, 12, 11), outline=LIME)
        draw.rectangle((6, 5, 10, 9), fill=SHADE)
    return image


def path_tile():
    image = courtyard(8, paving=True)
    draw = ImageDraw.Draw(image)
    for y in (3, 25):
        draw.rectangle((0, y, 31, y + 3), fill=SHADE)
        draw.line((0, y, 31, y), fill=SUN)
        for x in (2, 10, 18, 26):
            draw.point((x, y + 2), fill=LIME)
    return image


def rail(size, side):
    image = Image.new("RGBA", size)
    draw = ImageDraw.Draw(image)
    if side == "v":
        draw.rectangle((3, 0, 10, 31), fill=DARK)
        draw.rectangle((3, 0, 7, 31), fill=CLAY)
        draw.line((3, 0, 3, 31), fill=SUN)
        for y in (2, 10, 18, 26):
            draw.rectangle((2, y, 5, y + 3), fill=SUN)
            draw.line((2, y, 2, y + 3), fill=LIME)
    else:
        y = size[1] - 6 if side == "n" else 0
        draw.rectangle((0, y, 31, y + 5), fill=DARK)
        draw.rectangle((0, y, 31, y + 2), fill=CLAY)
        draw.line((0, y, 31, y), fill=SUN)
        for x in (2, 10, 18, 26):
            draw.rectangle((x, max(0, y - 2), x + 3, y + 1), fill=SUN)
            draw.line((x, max(0, y - 2), x + 3, max(0, y - 2)), fill=LIME)
    return image


def abutment():
    image = Image.new("RGBA", (18, 28))
    draw = ImageDraw.Draw(image)
    draw.ellipse((0, 16, 17, 27), fill=SHADOW)
    draw.polygon(((2, 7), (5, 4), (12, 4), (15, 8), (15, 24), (3, 24)), fill=DARK)
    draw.rectangle((3, 8, 12, 21), fill=CLAY)
    draw.polygon(((2, 7), (5, 4), (12, 4), (15, 8), (12, 10), (5, 10)), fill=SUN)
    draw.line((5, 5, 12, 5), fill=LIME)
    draw.line((4, 16, 11, 16), fill="#ae775a")
    return image


def gate(vertical=False):
    image = Image.new("RGBA", (16, 32) if vertical else (32, 30))
    draw = ImageDraw.Draw(image)
    if vertical:
        draw.rectangle((4, 0, 11, 31), fill="#4b3e3f")
        draw.line((5, 0, 5, 31), fill="#b18b6e")
        draw.line((9, 0, 9, 31), fill="#8b6654")
        for y in (3, 10, 17, 24):
            draw.line((4, y, 11, y), fill="#836250")
            draw.point((7, y + 1), fill=LIME)
    else:
        for x in range(1, 32, 6):
            draw.rectangle((x, 6, x + 3, 25), fill="#4b3e3f")
            draw.line((x, 6, x, 24), fill="#b18b6e")
            draw.point((x + 1, 5), fill=LIME)
        for y in (9, 20):
            draw.rectangle((0, y, 31, y + 2), fill="#836250")
            draw.line((0, y, 31, y), fill="#ad8267")
            for x in range(2, 32, 6):
                draw.point((x, y + 1), fill=LIME)
    return image


def turret(draw, x, y, width, bottom):
    depth = 6
    end = x + width
    draw.polygon(((x, y + 4), (end, y + 4), (end + depth, y + 9), (end + depth, bottom - 4),
                  (end, bottom), (x, bottom)), fill=SHADE)
    draw.polygon(((x + 1, y + 6), (end - 1, y + 6), (end, bottom - 1), (x, bottom - 1)), fill=CLAY)
    draw.polygon(((x, y + 5), (x + 5, y + 1), (end, y + 1), (end + depth, y + 6),
                  (end, y + 9), (x, y + 9)), fill=SUN)
    draw.line((x, y + 5, end, y + 5), fill=LIME)
    for px in range(x + 1, end - 1, 5):
        draw.rectangle((px, y + 3, px + 2, y + 6), fill=SUN)
        draw.line((px, y + 3, px + 2, y + 3), fill=LIME)
        draw.polygon(((px, y + 15), (px + 1, y + 13), (px + 3, y + 15)), fill=DARK)
    draw.line((x + 1, y + 18, end - 1, y + 18), fill=SUN)
    draw.rectangle((x + width // 2 - 1, y + 24, x + width // 2 + 1, y + 29), fill=DARK)
    draw.line((x + 1, bottom - 2, end - 1, bottom - 2), fill=SUN)


def kasbah(compact=False):
    image = Image.new("RGBA", (92, 78))
    draw = ImageDraw.Draw(image)
    draw.polygon(((3, 58), (67, 58), (91, 67), (85, 75), (13, 77), (3, 72)), fill=SHADOW)
    y = 20 if compact else 10
    draw.polygon(((11, y + 7), (66, y + 4), (78, y + 14), (78, 59), (70, 67), (10, 67)),
                 fill=DARK)
    draw.rectangle((11, y + 13, 69, 65), fill="#ad775b")
    draw.polygon(((11, y + 8), (23, y + 2), (66, y + 2), (77, y + 12),
                  (68, y + 17), (11, y + 17)), fill=SUN)
    draw.line((13, y + 13, 68, y + 13), fill=LIME)
    for row in (y + 22, y + 26):
        for x in range(21, 65, 6):
            draw.polygon(((x, row), (x + 2, row - 2), (x + 4, row), (x + 2, row + 1)), fill=SHADE)
    if compact:
        turret(draw, 12, 25, 20, 67)
        turret(draw, 62, 16, 18, 66)
    else:
        turret(draw, 9, 12, 19, 67)
        turret(draw, 28, 5, 22, 49)
        turret(draw, 62, 14, 19, 66)
    draw.polygon(((32, 66), (32, 53), (35, 48), (41, 45), (48, 49), (51, 54), (51, 66)), fill=SUN)
    draw.polygon(((35, 66), (35, 54), (38, 50), (42, 48), (48, 54), (48, 66)), fill="#645044")
    for x in (37, 40, 44, 46):
        draw.line((x, 55, x, 65), fill="#87644f")
    draw.point((44, 59), fill=LIME)
    draw.line((32, 66, 51, 66), fill=LIME)
    return image


def palm():
    image = Image.new("RGBA", (46, 47))
    draw = ImageDraw.Draw(image)
    draw.ellipse((4, 30, 43, 45), fill=SHADOW)
    draw.line(((23, 39), (22, 29), (24, 16)), fill="#735e4b", width=4)
    draw.line(((23, 38), (23, 28), (25, 17)), fill="#b29370", width=1)
    for dx, dy in ((-19, 5), (-17, -2), (-11, -9), (0, -13), (10, -9), (17, -5), (17, 4)):
        draw.polygon(((23, 15), (23 + dx // 2, 10 + dy // 2), (23 + dx, 15 + dy),
                      (23 + dx // 2, 17 + dy // 2)), fill=LEAF)
        draw.line((23, 15, 23 + dx, 15 + dy), fill="#849372")
    draw.rectangle((21, 15, 25, 18), fill="#957957")
    return image


def terrace_steps():
    image = Image.new("RGBA", (45, 30))
    draw = ImageDraw.Draw(image)
    draw.ellipse((1, 15, 44, 29), fill=SHADOW)
    for row in range(4):
        x, y = 6 - row, 4 + row * 4
        draw.polygon(((x + 4, y), (x + 31, y), (x + 37, y + 3), (x + 37, y + 7),
                      (x, y + 7), (x, y + 3)), fill=SHADE)
        draw.polygon(((x + 4, y), (x + 31, y), (x + 37, y + 3), (x, y + 3)), fill=SUN)
        draw.line((x + 2, y + 3, x + 34, y + 3), fill=LIME)
    return image


def urns():
    image = Image.new("RGBA", (36, 25))
    draw = ImageDraw.Draw(image)
    draw.ellipse((0, 12, 35, 24), fill=SHADOW)
    for x, y, color, light in ((1, 5, "#95745d", "#bea07b"), (12, 0, CLAY, LIME),
                                (23, 8, "#7b695d", "#a68b73")):
        draw.ellipse((x, y + 4, x + 11, y + 15), fill=color, outline=DARK)
        draw.line((x + 2, y + 9, x + 9, y + 9), fill=light)
        draw.rectangle((x + 3, y + 2, x + 8, y + 5), fill=color)
        draw.line((x + 3, y + 2, x + 8, y + 2), fill=light)
    return image


def brazier():
    image = Image.new("RGBA", (28, 34))
    draw = ImageDraw.Draw(image)
    draw.ellipse((1, 20, 26, 33), fill=SHADOW)
    draw.ellipse((2, 13, 24, 29), fill=(223, 139, 89, 80))
    for x in (7, 18):
        draw.line((x, 21, x - 2, 30), fill=DARK, width=2)
    draw.polygon(((4, 18), (23, 18), (19, 25), (9, 25)), fill="#5a4842")
    draw.line((5, 19, 22, 19), fill="#ab8062")
    draw.polygon(((7, 18), (10, 12), (12, 14), (15, 5), (17, 12), (20, 15), (21, 18)),
                 fill="#dc895b")
    draw.polygon(((11, 17), (13, 13), (15, 16), (17, 12), (18, 17)), fill="#f0c087")
    return image


def main():
    straight, corner = wall(), wall(corner=True)
    passage = path_tile()
    side = rail((12, 32), "v")
    manifest = SPRITES / "manifest.json"
    catalog = json.loads(manifest.read_text(encoding="utf-8"))
    catalog["worlds"]["ait_ben_haddou"] = {
        "pixelScale": 2,
        "tile": SIZE,
        "islandMargin": {"x": 15, "y": 17},
        "floor": {
            "main": [save(f"patio_{i}", courtyard(i)) for i in range(3)],
            "worn": [save(f"piedra_{i}", courtyard(i + 7, paving=True)) for i in range(2)],
        },
        "sea": [save(f"valle_{i}", valley(i)) for i in range(2)],
        "shore": {
            "n": save("muralla_n", straight),
            "e": save("muralla_e", straight.transpose(Image.Transpose.ROTATE_270)),
            "s": save("muralla_s", ImageOps.flip(straight)),
            "w": save("muralla_o", straight.transpose(Image.Transpose.ROTATE_90)),
            "nw": save("muralla_no", corner),
            "ne": save("muralla_ne", ImageOps.mirror(corner)),
            "sw": save("muralla_so", ImageOps.flip(corner)),
            "se": save("muralla_se", corner.transpose(Image.Transpose.ROTATE_180)),
        },
        "bridge": {
            "ew": [save("camino_eo", passage)],
            "ns": [save("camino_ns", passage.transpose(Image.Transpose.ROTATE_90))],
            "railN": save("pretil_n", rail((32, 20), "n")),
            "railW": save("pretil_o", side),
            "railE": save("pretil_e", ImageOps.mirror(side)),
            "fascia": save("pretil_s", rail((32, 8), "s")),
            "pile": save("estribo", abutment()),
            "gateH": save("reja_eo", gate()),
            "gateV": save("reja_ns", gate(vertical=True)),
        },
        "props": {
            "cornerTop": [
                {"image": save("alcazaba", kasbah()), "foot": [44, 66]},
                {"image": save("recinto", kasbah(compact=True)), "foot": [43, 66]},
            ],
            "cornerBottom": [
                {"image": save("escalones", terrace_steps()), "foot": [22, 23]},
                {"image": save("palmera", palm()), "foot": [23, 38]},
            ],
            "edge": [
                {"image": save("brasero", brazier()), "foot": [14, 29]},
                {"image": save("tinajas", urns()), "foot": [17, 20]},
            ],
        },
    }
    manifest.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
