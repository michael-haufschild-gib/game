// World-space handholds for Mara. The drawing and character use the same points.
const branchCap = ({x,y}) => y<309 ? {x:x-7,y:374} : {x,y};
const exhaustCap = ({x,y}) => y<332 ? {x:x+8,y:369} : {x,y};
const upperHorn = ({x,y}) => y<286 ? {x:x-8,y:378} : {x,y};

const PURCHASES = {
  7: {0: ({x,y}) => ({x:x+20,y:382+(y-247)*.21})},
  8: {0: ({x,y}) => ({x:x+9,y:388-(y-322)*.32})},
  9: {0:branchCap, 1:({x,y})=>({x:x-8,y:382+(y-327)*.22}), 4:branchCap},
  10: {2:({x,y})=>({x:x+18,y:390-(y-260)*.24})},
  11: {0:({x,y})=>({x:x+16,y:398-(y-255)*.28})},
  12: {0:exhaustCap, 5:exhaustCap},
  13: {0:upperHorn, 4:({x})=>({x:x-11,y:381,rigged:false}), 5:({x})=>({x:x-4,y:377}), 6:upperHorn},
};

export function lustReach(scene, prop) {
  const purchase = PURCHASES[scene]?.[prop.id];
  return purchase ? purchase(prop) : {x:prop.x,y:prop.y};
}
