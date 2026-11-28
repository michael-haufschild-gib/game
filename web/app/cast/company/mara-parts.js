import { houseURL } from "../../boot/paths.js";
import { loadWardrobe } from "../costume/wardrobe/art.js";
import { warmCostume } from "../../lighting/relighting/atlas.js";
import { stampCostume } from "../../lighting/relighting/surface.js";
import { jointMount } from "../costume/wet-costume/seams.js";
import { paintDye } from "../costume/wet-costume/pigment.js";
// Source rectangles and joint coordinates on the original detached-parts painting.
// Each pivot is an actual seam, rivet, heel or knuckle on that piece of paper.
const mara = {
  head:   { box:[10,36,424,379], pivot:[229,394] },
  coat:   { box:[511,10,302,419], pivot:[665,369], end:[624,89] },
  upper:  { box:[1029,12,158,413], pivot:[1127,67], end:[1102,396] },
  hand:   { box:[1462,10,176,429], pivot:[1511,42], end:[1582,409] },
  thigh:  { box:[110,450,209,416], pivot:[217,509], end:[210,835] },
  shin:   { box:[548,464,116,325], pivot:[607,489], end:[605,779] },
  shoe:   { box:[531,737,277,134], pivot:[606,777] },
  tail:   { box:[907,447,353,430], pivot:[1222,474] },
  purse:  { box:[1394,474,333,396], pivot:[1628,511] },
};

const silvio = {
  head: {box:[7,6,411,422],pivot:[244,395]},
  coat: {box:[520,20,284,410],pivot:[665,365],end:[619,77]},
  upper:{box:[1028,20,146,406],pivot:[1123,62],end:[1083,389]},
  hand: {box:[1455,18,165,420],pivot:[1496,44],end:[1575,406]},
  thigh:{box:[109,451,204,406],pivot:[214,503],end:[214,817]},
  shin: {box:[539,460,120,319],pivot:[592,492],end:[597,768]},
  shoe: {box:[536,735,269,132],pivot:[597,767]},
  tail: {box:[901,451,350,420],pivot:[1224,475]},
  purse:{box:[1444,568,181,179],pivot:[1534,590]},
};

export const actorParts={mara,silvio};

export async function loadActor(role) {
  const image = new Image();
  image.src = houseURL(`assets/actors/${role}-joints.webp`);
  await Promise.all([image.decode(),warmCostume(),role==="silvio" && loadWardrobe()]);
  return {role,sheet:image,parts:actorParts[role]};
}

function paper(ctx, actor, key) {
  const part=actor.parts[key];
  const [x, y, w, h] = part.box;
  const dest=[x-part.pivot[0],y-part.pivot[1],w,h];
  ctx.drawImage(actor.sheet,x,y,w,h,...dest);
  if(actor.moisture)paintDye(ctx,actor,key,dest);
  stampCostume(ctx,actor.role,key,dest);
}

export function cutout(ctx, image, key, anchor, radians, scale) {
  ctx.save();
  ctx.translate(...anchor);
  ctx.rotate(radians);
  ctx.scale(scale, scale);
  paper(ctx,image,key);
  ctx.restore();
}

export function bone(ctx, image, key, from, to) {
  const mount=jointMount(image.parts[key],from,to);
  cutout(ctx,image,key,from,mount.angle,mount.scale);
}
