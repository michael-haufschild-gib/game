"""Pack measured holes and the surviving ironwork from the original five stage plates."""
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / "web"
SCALE = 4
TILE = 202


def enlarged(points):
    return [(round(x * SCALE), round(y * SCALE)) for x, y in points]


def stencils(site):
    _, _, w, h = site["crop"]
    mask = Image.new("L", (w * SCALE, h * SCALE))
    metal = Image.new("L", mask.size)
    ImageDraw.Draw(mask).polygon(enlarged(site["mouth"]), fill=255)
    ink = ImageDraw.Draw(metal)
    for polygon in site["iron"]:
        ink.polygon(enlarged(polygon), fill=255)
    for width, points in site["rods"]:
        ink.line(enlarged(points), fill=255, width=round(width * SCALE), joint="curve")
    metal = ImageChops.multiply(metal, mask)
    aperture = ImageChops.subtract(mask, metal)
    # Soften the perimeter only. Thin iron wires still have to intercept the gas.
    aperture = aperture.filter(ImageFilter.GaussianBlur(0.28 * SCALE))
    return tuple(im.resize((w, h), Image.Resampling.LANCZOS) for im in (aperture, metal))


def pack(sites):
    atlas = Image.new("RGBA", (TILE * len(sites), TILE * 3))
    transmission = bytearray()
    for slot, site in enumerate(sites):
        source = Image.open(ROOT / "assets" / (site["art"] + ".webp"))
        if source.size != tuple(site["size"]):
            raise ValueError(f'{site["art"]} no longer matches its survey')
        x, y, w, h = site["crop"]
        aperture, front = stencils(site)
        matte = Image.new("RGBA", (w, h), "white")
        matte.putalpha(aperture)
        fittings = source.crop((x, y, x + w, y + h)).convert("RGBA")
        fittings.putalpha(front)
        atlas.paste(matte, (TILE * slot, 0))
        atlas.paste(fittings, (TILE * slot, TILE))
        atlas.paste(ImageEnhance.Brightness(fittings).enhance(.47), (TILE * slot, TILE * 2))
        x, y, w, h = site["fuel"]
        opening = aperture.crop((x, y, x + w, y + h)).resize((40, 48), Image.Resampling.BOX)
        transmission.extend(opening.tobytes())
    return atlas, transmission


if __name__ == "__main__":
    surveys = json.loads((ROOT / "app/effects/hearth/surveys.json").read_text())
    atlas, through_iron = pack(surveys)
    atlas.save(ROOT / "assets/props/firebox-iron.webp", lossless=True, method=3)
    (ROOT.parent / "src/physics/hearth/mouths.bin").write_bytes(through_iron)
