import { limb, oval, stroke } from "./drawing.js";
import { costume, portrait, wardrobe } from "./portraits.js";
import { workingSleeve } from "./working-sleeves.js";
import { workingShoes } from "./working-shoes.js";
import { residentLegs } from "./leg-pose.js";
import { tugCheek } from "../../circles/05-wrath/jettyvoices/acting.js";
import { performer,residentLamps } from "../../engine/performers.js";

function boot(ctx, heel, colour) {
  const [x, y] = heel;
  stroke(ctx, [[x - 1, y - 3], [x, y], [x + 5, y + 0.4], [x + 7, y - 0.3]], colour, 3.4);
}

function leg(ctx, person, pose, near) {
  if(workingShoes(ctx,person,pose))return;
  const {hip,knee,ankle,sole}=pose,dark=near?"#58483e":"#3c3535";
  limb(ctx, hip, knee, 4.2, 2.9, dark);
  limb(ctx, knee, ankle, 2.8, 1.7, dark);
  boot(ctx, [sole[0],sole[1]-1], "#302a2b");
}

function elbow(shoulder, wrist, direction) {
  const dx = wrist[0] - shoulder[0];
  const dy = wrist[1] - shoulder[1];
  const distance = Math.max(1, Math.hypot(dx, dy));
  const bend = direction * Math.sqrt(Math.max(0, 16.5 ** 2 - distance ** 2 / 4));
  return [
    (shoulder[0] + wrist[0]) / 2 - dy / distance * bend,
    (shoulder[1] + wrist[1]) / 2 + dx / distance * bend,
  ];
}

function arm(ctx, person, shoulder, wrist, near) {
  const [coat, edge, skin] = wardrobe(person);
  const hinge = elbow(shoulder, wrist, near ? 1 : -1);
  if(workingSleeve(ctx,person,shoulder,hinge,wrist,near))return;
  const fabric = near ? coat : "#3d3435";
  limb(ctx, shoulder, hinge, 4.3, 3.6, fabric);
  limb(ctx, hinge, wrist, 3.4, 1.9, fabric);
  stroke(ctx, [[hinge[0] - 0.3, hinge[1] - 1], [hinge[0] + 1.5, hinge[1] + 1]], edge, 0.7);
  oval(ctx, wrist[0] + 0.3, wrist[1], 2.25, 1.75, skin);
  stroke(ctx, [wrist, [wrist[0] + 3.4, wrist[1] - 0.5]], skin, 1.1);
}

export function drawPuppet(ctx, person, p) {
  performer(ctx,p.x,p.y,p.size,surface=>paintPuppet(surface,person,p),residentLamps(ctx));
}
function paintPuppet(ctx,person,p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.size * p.facing, p.size);
  oval(ctx, 0, 0.7, 14, 1.4, "rgba(23,15,16,.42)");
  const [far,near]=residentLegs(p);
  leg(ctx,person,far,false);leg(ctx,person,near,true);
  ctx.scale(p.profile??1,1);
  ctx.translate(p.lean, p.dip);
  arm(ctx, person, [-4, -49], p.far, false);
  costume(ctx, person,p);
  portrait(ctx, person, p.head);
  if(p.riverJaw)tugCheek(ctx,p);
  arm(ctx, person, [3, -50], p.hand, true);
  ctx.restore();
}

export function inHand(ctx, p, paint) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.size * p.facing, p.size);
  ctx.scale(p.profile??1,1);
  ctx.translate(p.hand[0] + p.lean, p.hand[1] + p.dip);
  paint(ctx);
  ctx.restore();
}

export function cast(x, y, size, facing = 1) {
  return { x, y, size, facing, hand: [8, -26], far: [-6, -33], lean: 0, dip: 0, stance: 0, head: 0 };
}
