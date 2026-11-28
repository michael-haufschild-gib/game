const CORDS={
  56:{1:[4,83]},
  57:{2:[-8,89],3:[5,51]},
  59:{0:[-6,88],2:[0,58]},
  60:{6:[-7,112]},
  61:{0:[5,67]},
  62:{3:[-4,59]},
};

export function treacheryReach(scene,p) {
  const cord=CORDS[scene]?.[p.id];
  return cord?{x:p.x+cord[0],y:p.y+cord[1]}:{x:p.x,y:p.y};
}
