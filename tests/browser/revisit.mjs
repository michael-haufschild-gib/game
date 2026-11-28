const installed=new WeakSet();
async function restoreOnEntry(page) {
  if(installed.has(page))return;
  await page.addInitScript(()=>{
    const pending=sessionStorage.getItem("theatre-test-checkpoint");
    if(pending) {
      localStorage.setItem("ninth-bell.journey",pending);
      sessionStorage.removeItem("theatre-test-checkpoint");
    }
  });
  installed.add(page);
}

export async function revisit(page,scene,actorX=360) {
  await restoreOnEntry(page);
  await page.evaluate(async ([index,feetX])=>{
    const response=await fetch("./game.wasm");
    const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
    const w=instance.exports;w.visit(index);
    const machine=Array.from({length:w.save_len()},(_,i)=>w.save(i));
    const seed={version:1,scene:index,actorX:feetX,started:true,machine};
    // The ordinary outgoing page checkpoints on pagehide. Install this
    // rehearsal after its save and before the next ordinary module starts.
    sessionStorage.setItem("theatre-test-checkpoint",JSON.stringify(seed));
  },[scene,actorX]);
  await page.reload();
  await page.waitForFunction(()=>globalThis.document.querySelector("#theatre").dataset.started==="true");
}
