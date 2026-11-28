import { dryAt } from "../../scenery/terrain/dry-passage.js";
import { wetStage } from "../../scenery/plates/places.js";
import { bound } from "./trail.js";
import { floorHeight, supportAt } from "./ground.js";

function apron(trail, x, level, facing) {
  const stand = x-facing*25;
  if (stand !== trail.reachable(stand)) return null;
  const span = supportAt(trail,stand);
  if (!span || span.kind === 4) return null;
  const floor = floorHeight(span,stand);
  if (level-floor > 43.5 || level-floor < -23) return null;
  return {x,stand,floor,level,pool:undefined,facing,swim:false};
}

function besidePool(trail, x, pool, facing) {
  const lip = facing > 0 ? pool.left : pool.right;
  const bank = lip-facing*5;
  if (Math.abs(x-lip)>27 || bank!==trail.reachable(bank)) return null;
  const on = supportAt(trail,bank);
  if (!on || on.kind===4) return null;
  const floor = floorHeight(on,bank);
  if (pool.waterline-floor>25 || pool.waterline-floor < -23) return null;
  return {x,stand:bank,floor,level:pool.waterline,pool:pool.waterline,facing,swim:false};
}

function poolSite(trail,x,pool,facing) {
  const bank = besidePool(trail,x,pool,facing) ?? besidePool(trail,x,pool,-facing);
  if (bank) return bank;
  const stand = bound(x-facing*18,pool.left+4,pool.right-4);
  if (stand !== trail.reachable(stand)) return null;
  return {x,stand,floor:pool.waterline+26,level:pool.waterline,pool:pool.waterline,facing,swim:true};
}

export function shoreSite(j,x,y) {
  const trail = j.trail;
  if (dryAt(x) || x !== trail.reachable(x)) return null;
  const span = supportAt(trail,x);
  if (!span) return null;
  const facing = x >= trail.x ? 1 : -1;
  const inside = span.kind===4 && y<=floorHeight(span,x);
  const datum = inside ? span.waterline : j.wet.surfaceY;
  const height = j.wet.heightAt(x,datum);
  if (y<height-3) return null;
  // Touching deep inside a traversable pool directs a dive through the existing swim controller.
  if (inside) return y>height+18 ? null : poolSite(trail,x,span,facing);
  if (!wetStage(trail.sceneAt(x))) return null;
  return apron(trail,x,datum,facing) ?? apron(trail,x,datum,-facing);
}
