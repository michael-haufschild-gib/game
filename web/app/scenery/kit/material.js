import { oval, path, stroke } from "../../cast/company/drawing.js";

export { oval, path, stroke };

export function linear(ctx, start, end, colours) {
  const gradient = ctx.createLinearGradient(...start, ...end);
  colours.forEach(([offset, colour]) => gradient.addColorStop(offset, colour));
  return gradient;
}

export function lampGlow(ctx, x, y, radius, strength) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, radius);
  glow.addColorStop(0, `rgba(255,217,145,${strength})`);
  glow.addColorStop(0.28, `rgba(224,143,62,${strength * 0.53})`);
  glow.addColorStop(1, "rgba(184,86,37,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
}

function speckleTile() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 64;
  const brush = tile.getContext("2d");
  let seed = 7263;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 430; i++) {
    brush.fillStyle = i % 3 ? "rgba(19,10,8,.21)" : "rgba(253,218,160,.19)";
    brush.fillRect(random()*64, random()*64, .45 + random()*2, .45 + random()*.7);
  }
  return tile;
}

export function engraving(ctx) {
  return ctx.createPattern(speckleTile(), "repeat");
}

export function grain(ctx, shape, texture) {
  ctx.fillStyle = texture;
  ctx.fill(shape);
}

export function rivet(ctx, x, y, radius = 2.2) {
  oval(ctx, x, y, radius, radius, "#241812");
  oval(ctx, x-.45, y-.55, radius*.68, radius*.65, "#af865b");
  stroke(ctx, [[x-radius*.55,y+.35],[x+radius*.35,y-.6]], "#66513d", .8);
}

export function rubbedEdge(state, prop) {
  const selected = state.focusId === prop.id || state.heldId === prop.id;
  return selected ? "#ffe3aa" : "#c3a478";
}

export function placement(ctx, prop, draw) {
  if (!prop?.visible) return;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  draw();
  ctx.restore();
}

export function fixedLayer(draw) {
  const surface = document.createElement("canvas");
  surface.width = 960;
  surface.height = 540;
  draw(surface.getContext("2d"));
  return surface;
}
