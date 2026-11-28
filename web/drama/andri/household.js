import { familyTerminal } from "./evidence.js";

export class Household {
  constructor(wasm, data, frontier) {
    this.wasm = wasm;
    const code = data?.record;
    const valid = data?.version === 1 && Number.isInteger(code) && code >= 0 && code < (1<<18);
    if (wasm?.family_restore && !(valid && wasm.family_restore(code,frontier))) wasm.family_restore(0,frontier);
  }
  get record() { return this.wasm?.family_record?.() ?? 0; }
  save() {return {version:1,record:this.record};}
  publicLine(scene,last) {
    return scene===63 && last?.family && this.record>>16===3 ? familyTerminal() : "";
  }
  stage(state,scene) {
    state.family = this.record;
    if ([4,18,25,29,51].includes(scene)) state.hasResidents = true;
    return state;
  }
}
