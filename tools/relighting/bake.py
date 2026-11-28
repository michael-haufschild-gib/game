"""Rebuild costume.png from the production joint registrations and original art.

Run from any directory using Python with Pillow. The game needs only the baked PNG.
"""

import json
import math
from pathlib import Path
import subprocess
import sys
from PIL import Image, ImageFilter

sys.dont_write_bytecode = True
from folds import form

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ART = ROOT / "web/assets/actors"
OUT = ROOT / "web/app/lighting/relighting"
SIDE, PAD, COLS = 64, 2, 6
ORDER = ("head","coat","upper","hand","thigh","shin","shoe","tail","purse")
EXTRA = ("bare","cap","wrist","other-wrist")


def fixed_crops():
    query = "import {actorParts} from './web/app/cast/company/mara-parts.js'; console.log(JSON.stringify(actorParts));"
    return json.loads(subprocess.check_output(["node","--input-type=module","-e",query], cwd=ROOT))


def surfaces():
    for role, parts in fixed_crops().items():
        with Image.open(ART / f"{role}-joints.webp") as sheet:
            for key in ORDER:
                x,y,w,h = parts[key]["box"]
                yield role, key, sheet.crop((x,y,x+w,y+h))
    for key in EXTRA:
        with Image.open(ART / f"silvio-{key}.webp") as piece:
            yield "silvio", key, piece.copy()


def relief(folds,u,v):
    height = 0
    for x,y,aw,ah,c,s,d in folds:
        dx,dy = u-x,v-y
        a,b = (dx*c+dy*s)/aw,(dy*c-dx*s)/ah
        height += d*math.exp(-1.6*(a*a+b*b))
    return height


def byte(value):
    return round(max(0,min(1,value))*255)


def stamp(role,key,source):
    n=SIDE-2*PAD
    base=source.convert("RGBA").resize((n,n),Image.Resampling.LANCZOS)
    alpha=base.getchannel("A")
    inner=alpha.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.55))
    padded=Image.new("L",(n+12,n+12));padded.paste(alpha,(6,6))
    cushion=padded.filter(ImageFilter.GaussianBlur(5)).crop((6,6,n+6,n+6))
    light=base.convert("L").filter(ImageFilter.GaussianBlur(1.1))
    folds=[(x,y,aw,ah,math.cos(math.radians(a)),math.sin(math.radians(a)),d)
           for x,y,aw,ah,a,d in form(role,key)]
    output=[]
    for y in range(n):
        for x in range(n):
            xy=(x,y)
            profile=cushion.getpixel(xy)/255
            value=.09+.24*profile+.075*light.getpixel(xy)/255+relief(folds,(x+.5)/n,(y+.5)/n)
            output.append((byte(value),inner.getpixel(xy),0,alpha.getpixel(xy)))
    image=Image.new("RGBA",(n,n));image.putdata(output)
    return image


def bake():
    atlas=Image.new("RGBA",(SIDE*COLS,SIDE*4))
    for i,(role,key,img) in enumerate(surfaces()):
        at=(i%COLS*SIDE+PAD,i//COLS*SIDE+PAD)
        atlas.paste(stamp(role,key,img),at)
    atlas.save(OUT/"costume.png",optimize=True)


if __name__=="__main__":
    bake()
