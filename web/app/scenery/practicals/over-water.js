import { houseFixtures } from "../../lighting/architecture.js";

export function aboveBasin(room){
  const lamps=houseFixtures(room);
  const prompt=room.carriedPractical;
  if(!prompt)return lamps;
  const [x,y,r,p,tint]=prompt.wick;
  return [...lamps,{lamp:[x+(prompt.scene-room.scene)*960,y,r,p],flame:tint}];
}
