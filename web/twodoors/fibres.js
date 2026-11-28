let rag;

function makeRag(){
  const sheet=globalThis.document?.createElement("canvas");
  if(!sheet)return null;
  sheet.width=128;sheet.height=64;
  const c=sheet.getContext("2d"),ink=c.createImageData(128,64);
  let roll=71719;
  for(let y=0;y<64;y++)for(let x=0;x<128;x++){
    roll=(Math.imul(roll,1664525)+1013904223)>>>0;
    const grit=(roll>>>26)/2,wire=(y%4===0?12:0)+(x%29===2?16:0);
    const n=(x+128*y)*4;
    ink.data[n]=126+grit+wire;ink.data[n+1]=106+grit+wire;ink.data[n+2]=77+grit+wire;
    ink.data[n+3]=81;
  }
  c.putImageData(ink,0,0);return sheet;
}
export function fibres(c,x,y,w,h){
  rag??=makeRag();
  if(!rag)return;
  c.save();c.clip();c.drawImage(rag,x,y,w,h);c.restore();
}
