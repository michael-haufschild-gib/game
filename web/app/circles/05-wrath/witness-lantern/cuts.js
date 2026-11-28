import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";

const dyes={accuser:"#401f1d",answer:"#26343e"};
const stock=imageStock(async name=>{
  const img=new Image();img.src=houseURL("app/circles/05-wrath/witness-lantern/art/"+name+".webp");await img.decode();
  if(name==="clasp")return {img,shadow:img};
  const glass=document.createElement("canvas");glass.width=img.width;glass.height=img.height;
  const ink=glass.getContext("2d");
  ink.drawImage(img,0,0);ink.globalCompositeOperation="source-atop";
  ink.fillStyle=dyes[name];ink.globalAlpha=.83;ink.fillRect(0,0,glass.width,glass.height);
  return {img,shadow:glass};
});
const man="M1 99Q1 65 24 50L22 37 15 35Q8 30 23 16Q42 -2 60 5L66 17 62 24 65 34 70 36 64 40 63 47 54 50 46 48 48 55 67 66 80 53 83 29 76 22 77 15 82 14 87 10 96 14 99 22 93 32 97 64 91 74 70 87 57 81 58 98Z";
const woman="M3 99L5 70 12 47 12 27 15 16 18 16 18 33 22 13 25 15 24 33 29 16 32 18 29 37 38 30 40 35 30 48 28 67 49 54 51 46 43 43 42 38 37 36 40 31 43 29 43 22Q47 7 64 5 87 0 95 19L100 32 90 37 93 46 80 51 89 63 95 98Z";
const arm="M0 23L17 19 29 27 45 27 60 16Q66 13 68 17L73 20 76 25 70 35 64 38 59 33 45 34 28 41 16 46 0 53Z";
const sleeve="M40 42Q54 25 66 23L98 4 100 45 85 53 59 58 48 57Z";
function shape(c,d,colour){c.fillStyle=colour;c.fill(new Path2D(d));}
function substitute(c,name){
  if(name==="clasp"){
    shape(c,sleeve,"#52626b");shape(c,arm,"#af825a");
    c.lineWidth=1.5;c.strokeStyle="#645140";c.stroke(new Path2D("M57 27Q64 22 70 25M59 31Q65 26 69 29M63 35L68 31"));return;
  }
  const left=name==="accuser";
  shape(c,left?man:woman,dyes[name]);
  c.strokeStyle="#ad8760";c.lineWidth=1.8;
  c.stroke(new Path2D(left?"M50 27L57 26M61 42L55 42M80 18L93 21":"M43 30L51 28M44 40L51 40M20 38L27 41"));
}
// box is the cut's [x,y,width,height] on the glass or paper it is pasted to.
export function cut(c,name,box,shadow=false){
  const [x,y,w,h]=box;
  let part=stock.get(name);
  if(!part && typeof Image!=="undefined"){stock.request(name);part=stock.get(name);}
  if(part){c.drawImage(shadow?part.shadow:part.img,x,y,w,h);return;}
  c.save();c.translate(x,y);c.scale(w/100,h/(name==="clasp"?59:100));substitute(c,name);c.restore();
}
export function loadWitnessCuts(){return Promise.all(["accuser","answer","clasp"].map(name=>stock.request(name)));}
