// Two independently pivoted fragments of the same engraved theatre bell.
function layer(image) {
  const canvas=document.createElement("canvas");
  canvas.width=image.width;canvas.height=image.height;
  return canvas;
}
export function bronze(image) {
  const tongue=new Path2D("M213 403L246 403 245 422Q236 434 250 451Q272 481 247 498Q222 514 204 492Q189 476 204 455Q220 434 215 421Z");
  const shell=layer(image),clapper=layer(image);
  const plate=shell.getContext("2d");
  plate.drawImage(image,0,0);
  plate.save();plate.clip(tongue);
  plate.globalCompositeOperation="source-atop";
  plate.drawImage(image,265,400,55,110,196,400,67,110);
  plate.restore();
  const metal=clapper.getContext("2d");
  metal.clip(tongue);metal.drawImage(image,0,0);
  return {shell,clapper};
}

export function swingBell(ctx,metal,turn,inside) {
  ctx.save();ctx.rotate(turn);
  ctx.drawImage(metal.shell,-46,2,92,106);
  ctx.save();
  ctx.translate(0,49);ctx.rotate(inside-turn);ctx.translate(0,-49);
  ctx.drawImage(metal.clapper,-46,2,92,106);
  ctx.restore();ctx.restore();
}
