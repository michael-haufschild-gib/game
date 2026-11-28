import assert from "node:assert/strict";
export function touchBoard(j,settle=true){
  const s=j.snapshot(),mark=s.drama.marks.find(m=>m.boardFrom!==undefined);
  assert.ok(mark,"Mara must be offered a real end or its supported destination");
  j.down(s.origin+mark.x,mark.y,6);j.up(s.origin+mark.x,mark.y);
  assert.equal(j.drama.exchange?.initial,mark.boardFrom,"the cut end should take the touch");
  if(settle)finishTurn(j);
  return mark;
}
export function finishTurn(j) {
  for(let n=0;n<2200 && j.drama.exchange;n++)j.tick(1/60);
  assert.equal(j.drama.exchange,null,"both people should reach their supports");
}
export function seatBoth(j){
  const first=j.wasm.boardends_state();
  for(let n=first;n<7;n++){
    touchBoard(j);
    assert.equal(j.wasm.boardends_state(),n+1,"board transfer from support "+n);
  }
  assert.equal(j.drama.finished(48),true);
}
export function putOnDesk(j){
  if(j.wasm.boardends_state()!==8)return;
  touchBoard(j);
  assert.equal(j.wasm.boardends_state(),9,"the two separate boards must arrive at the printer’s actual trestles");
}
export function waitFor(j,condition){
  for(let f=0;f<1800&&!condition();f++)j.tick(1/60);
  assert.ok(condition(),"Mara and the girl should reach the named physical position");
}
