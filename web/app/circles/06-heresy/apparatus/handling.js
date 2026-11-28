// Sliding rods and tatter cords are drawn at these same world-space grips.
const TAILS = {
  35: {0:[0,92]},
  36: {0:[13,119],3:[-8,61]},
  37: {1:[9,101],3:[-9,73]},
  39: {0:[-7,100],2:[0,90]},
  41: {3:[-7,76]},
};

export function heresyReach(scene, p) {
  const tail = TAILS[scene]?.[p.id];
  return tail ? {x:p.x + tail[0],y:p.y + tail[1]} : {x:p.x,y:p.y};
}
