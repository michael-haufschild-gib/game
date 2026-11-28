// Installed before the document opens, to catch the actual cutouts submitted
// by the first presented frame and by the clerk's later reply.
export function observeWardrobe(){
  const mode=sessionStorage.getItem("observe-quay-wardrobe");
  if(!mode)return;
  const seen=new Set(),jaws=new Set(),report={first:null};
  const prints=new Map([[796,[19,"household","girl-face"]],[785,[406,"household","girl-coat"]],
    [1398,[7,"workshop","clerk-face"]],[1373,[364,"workshop","clerk-coat"]],[1556,[193,"workshop","jaw"]]]);
  let torn=mode==="torn";globalThis.mendQuaySheet=()=>{torn=false;};
  const decode=HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode=function(){
    if(torn&&this.src.endsWith("/household-cutouts.webp"))return Promise.reject(new Error("Torn household proof"));
    const ready=decode.call(this);
    if(!/\/(household|workshop)-cutouts\.webp$/u.test(this.src))return ready;
    return Promise.all([ready,new Promise(done=>setTimeout(done,100))]).then(()=>{});
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const part=prints.get(args[0]);
    if(args.length===8&&part&&part[0]===args[1]&&image.src?.endsWith("/"+part[1]+"-cutouts.webp")){
      if(part[2]==="jaw"){
        const t=this.getTransform();jaws.add(Math.round(Math.atan2(t.b,t.a)*10000));
      }else seen.add(part[2]);
    }
    return draw.call(this,image,...args);
  };
  const observer=new MutationObserver(()=>{
    if(document.querySelector("#theatre")?.dataset.started!=="true")return;
    report.first=[...seen].sort();observer.disconnect();
  });
  observer.observe(document,{subtree:true,attributeFilter:["data-started"]});
  globalThis.quayWardrobe=()=>({...report,seen:[...seen],jaws:jaws.size});
}
