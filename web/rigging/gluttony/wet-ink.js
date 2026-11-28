// A drop darkens the actual textile fibres. The centres of the small wet
// map coincide with the sewing pins; transparent cut paper stays transparent.
function plain(width,height){
  const c=document.createElement("canvas");c.width=width;c.height=height;
  return c.getContext("2d");
}
function layers(print){
  const veil=plain(7,7),ink=plain(print.width,print.height);
  return {veil,ink,pigment:veil.createImageData(7,7),levels:new Uint8Array(49)};
}
export function soakedPrint(stock,nodes){
  if(!nodes)return stock.print;
  const wet=stock.wet??=layers(stock.print);
  let changed=false,present=false;
  for(let i=0;i<nodes.length;i++){
    const amount=Math.round(115*Math.min(1,Math.max(0,nodes[i])));
    present||=amount>0;
    if(amount===wet.levels[i])continue;
    changed=true;wet.levels[i]=amount;
    wet.pigment.data.set([39,43,38,amount],i*4);
  }
  if(!present)return stock.print;
  if(changed){
    const {width:w,height:h}=stock.print;
    wet.veil.putImageData(wet.pigment,0,0);
    const c=wet.ink;c.save();c.clearRect(0,0,w,h);c.drawImage(stock.print,0,0);
    c.globalCompositeOperation="source-atop";
    c.drawImage(wet.veil.canvas,-w/12,-h/12,w*7/6,h*7/6);c.restore();
  }
  return wet.ink.canvas;
}
