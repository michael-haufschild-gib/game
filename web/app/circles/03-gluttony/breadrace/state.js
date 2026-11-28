const read = (wasm, first, count) => Array.from({length:count}, (_,i)=>wasm.meter(first+i));

export function readBreadrace(wasm) {
  const depth=read(wasm,13,6),drift=read(wasm,19,6);
  return {
    inlet:wasm.meter(9),discharge:wasm.meter(6),captured:wasm.meter(1),
    sample:wasm.meter(7),sampleDepth:wasm.meter(8),wetMark:wasm.meter(10),
    feeding:Boolean(wasm.meter(11)),stamped:Boolean(wasm.meter(12)),
    pocket:wasm.meter(41),filled:wasm.meter(42),travel:wasm.meter(43),
    sections:depth.map((h,i)=>({depth:h,drift:drift[i]})),husks:read(wasm,25,16),
  };
}
