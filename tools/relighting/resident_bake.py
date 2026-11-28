"""Bake the resident page from the production cutouts. Requires Pillow."""
import json
import math
from pathlib import Path
import subprocess
import sys
from PIL import Image, ImageFilter

sys.dont_write_bytecode = True
from bake import byte, relief
from resident_forms import COATS, head_form
from working_forms import working_form

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ART = ROOT / "web/assets/actors"
OUT = ROOT / "web/app/lighting/relighting"


def registration():
    script = OUT / "resident-register.mjs"
    return json.loads(subprocess.check_output(["node", str(script)], cwd=OUT))


def source(tile):
    with Image.open(ART / (tile["sheet"] + ".webp")) as picture:
        unit = picture.width / tile.get("sourceWidth",picture.width)
        x,y,w,h = tile["box"]
        crop = tuple(round(p*unit) for p in (x,y,x+w,y+h))
        if crop[0]<0 or crop[1]<0 or crop[2]>picture.width or crop[3]>picture.height:
            raise ValueError(f"Registration outside {picture.size}: {tile}")
        return picture.convert("RGBA").crop(crop)


def grain(base):
    luma=base.convert("L")
    smooth=luma.filter(ImageFilter.GaussianBlur(.86))
    cloth=luma.filter(ImageFilter.GaussianBlur(3.3))
    return [max(-.10,min(.10,(a-b)/255*.39)) for a,b in zip(smooth.get_flattened_data(),cloth.get_flattened_data())]


def landmarks(tile):
    key,who=tile["piece"],tile["subject"]
    if key=="head":
        shapes=head_form(who)
    elif key=="coat":
        shapes=[(.48,.26,.25,.18,-8,.18),*COATS[who]]
    else:
        shapes=working_form(who,key)
    return [(u,v,aw,ah,math.cos(math.radians(a)),math.sin(math.radians(a)),d)
            for u,v,aw,ah,a,d in shapes]


def impression(tile,side):
    cut=source(tile).resize((side,side),Image.Resampling.LANCZOS)
    alpha=cut.getchannel("A")
    interior=alpha.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.55))
    bevel=Image.new("L",(side+12,side+12));bevel.paste(alpha,(6,6))
    volume=bevel.filter(ImageFilter.GaussianBlur(4.5)).crop((6,6,side+6,side+6))
    shape=landmarks(tile);texture=grain(cut)
    pixels=[]
    for i,(edge,weight,paint) in enumerate(zip(volume.get_flattened_data(),interior.get_flattened_data(),alpha.get_flattened_data())):
        u,v=(i%side+.5)/side,(i//side+.5)/side
        z=.09+.24*edge/255+texture[i]+relief(shape,u,v)
        pixels.append((byte(z),weight,0,paint))
    output=Image.new("RGBA",cut.size);output.putdata(pixels)
    return output


def bake_residents():
    spec=registration()
    side,pad,cols=spec["cellSize"],spec["padding"],spec["columns"]
    rows=math.ceil(len(spec["tiles"])/cols)
    sheet=Image.new("RGBA",(cols*side,rows*side))
    for tile in spec["tiles"]:
        i=tile["cell"]
        sheet.paste(impression(tile,side-2*pad),(i%cols*side+pad,i//cols*side+pad))
    sheet.save(OUT/"residents.png",optimize=True)

if __name__=="__main__":
    bake_residents()
