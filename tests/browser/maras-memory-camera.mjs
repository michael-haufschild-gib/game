// Read the ends of the two painted forearms where their pieces are cut from
// the joint sheet. The renderer still paints and lights every original pixel.
export async function observeWrists(page) {
  await page.addInitScript(()=>{
    const proto=globalThis.CanvasRenderingContext2D.prototype,original=proto.drawImage;
    const record={far:null,scale:0,frames:[]};
    globalThis.observedMara=record;
    globalThis.addEventListener("pointerdown",event=>{
      record.tap={x:event.clientX,y:event.clientY,element:event.target.id||event.target.className};
    },true);
    function nextHand(wrist){
      if(!record.far){record.far=wrist;return;}
      if(record.scale>0){
        record.frames.push({span:(wrist.x-record.far.x)/record.scale,
          rise:(wrist.y-record.far.y)/record.scale});
        if(record.frames.length>300)record.frames.shift();
      }
      record.far=null;
    }
    proto.drawImage=function(sheet,...args){
      if(sheet.currentSrc?.endsWith("/mara-joints.webp") && args.length===8){
        const [x,y]=args,m=this.getTransform();
        if(x===10 && y===36)record.scale=Math.hypot(m.a,m.b)/.058;
        if(x===1462 && y===10)nextHand(m.transformPoint({x:71,y:367}));
      }
      return original.call(this,sheet,...args);
    };
  });
}
