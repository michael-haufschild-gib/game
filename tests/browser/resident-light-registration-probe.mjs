import { residentTile } from "../../web/app/lighting/relighting/residents.js";

// The clerk's spectacles, Neri's cap and Bina's baldric lie away from the face
// or cloth edge. Read the embossed photograph at the visible raised feature
// and at the adjacent piece of the same paper.
export function reliefLandmarks(){
  const points=[
    ["neri","head",[.43,.23],[.49,.115]],
    ["bina","coat",[.48,.47],[.58,.47]],
    ["ada","coat",[.43,.415],[.43,.34]],
    ["clerk","head",[.64,.375],[.64,.32]],
    [0,"upper",[.32,.65],[.49,.57]],
    [2,"shoe",[.54,.32],[.41,.33]],
  ];
  return points.map(([who,key,peak,edge])=>{
    const t=residentTile(who,key),s=document.createElement("canvas");s.width=60;s.height=60;
    const c=s.getContext("2d");c.drawImage(t.image,...t.crop,0,0,60,60);
    const p=c.getImageData(0,0,60,60).data;
    const at=v=>4*(Math.floor(v[1]*60)*60+Math.floor(v[0]*60));
    return {who,key,rise:p[at(peak)]-p[at(edge)],coverage:Math.min(p[at(peak)+1],p[at(edge)+1])};
  });
}
