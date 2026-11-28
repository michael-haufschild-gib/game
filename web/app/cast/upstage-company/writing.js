import { fade,mix } from "./cues.js";
import { person,place } from "./hands.js";

export const firstLine=[[-15,-26],[-12,-28],[-11,-25],[-9,-27],[-7,-25],[-5,-27],[-4,-25],[-1,-26],[1,-26]];
export const otherLine=[[-12,-22],[-9,-24],[-8,-21],[-6,-23],[-5,-21],[-2,-23],[0,-22],[4,-22],[6,-23]];
export function lineAt(points,amount) {
  const place=amount*(points.length-1),i=Math.min(points.length-2,Math.floor(place));
  return [mix(points[i][0],points[i+1][0],place-i),mix(points[i][1],points[i+1][1],place-i)];
}
export function writersPose(room,cue) {
  const fit=room.progress ?? 0, press=fade(cue.mechanical,.06,.23);
  const first=fade(cue.mechanical,.27,.53),other=fade(cue.mechanical,.59,.89);
  const lift=(1-fit)*5+(1-press)*(cue.reduced?1:.5+.5*Math.sin(cue.time*4.4))*.9;
  const corners=[[-21,-31-lift],[15,-29-2*(1-press)],[22,-19],[-14,-20]];
  const near=person(-35,0,"elder",.84),far=person(36,0,"neighbor",.96,-1);
  near.nod=.2;far.nod=.18;
  const release=fade(cue.mechanical,.90,1);
  place(near,1,corners[0]);place(far,1,[corners[1][0]+7*release,corners[1][1]+4*release]);
  place(far,0,[corners[2][0]+7*release,corners[2][1]+2*release]);
  near.hands[0]=[-4,-28];
  const attention=fade(cue.beat,2,3);
  near.nod+=attention*(cue.choices[2]===0?-.4:.2);far.nod+=attention*(cue.choices[2]===0?-.3:.15);
  const across=fade(cue.mechanical,.53,.59);
  const a=lineAt(firstLine,first), b=lineAt(otherLine,other);
  const pen=[mix(a[0],b[0],across),mix(a[1],b[1],across)-Math.sin(Math.PI*across)*3.5];
  if(cue.mechanical<.27)pen[1]-=6*(1-press);
  if(cue.mechanical>.89)pen[1]-=7*release;
  const neri={x:-7,y:-7,size:.86,facing:1,dip:4,lean:4,head:.22,stance:0,far:[-7,-29]};
  neri.hand=[(pen[0]-neri.x-2)/neri.size-neri.lean,(pen[1]-neri.y-5)/neri.size-neri.dip];
  return {near,far,neri,corners,pen,first,other,release};
}
