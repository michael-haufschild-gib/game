import { castSheet } from "../../../cast/shades/paper.js";
import { bankAt,galleryBounds,insideArches } from "./survey.js";

export function rainyBank(room,base){
  if(room.scene!==14 || !room.props?.length)return null;
  const left=base-room.origin;
  if(left>694 || left+960<304)return null;
  const art=castSheet("the-mud-beyond-the-tables");
  if(!art)return null;
  const picture=bankAt(base,room);
  room.rainBank=picture;room.rainScenery=art;
  return {key:"kitchen-courtyard",revision:picture[0],box:galleryBounds,draw(c){
    c.save();insideArches(c);c.drawImage(art,...picture);c.restore();
  }};
}
