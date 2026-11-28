const UNSET = -1;
const LEFT = 55 / 70;
const RIGHT = 55 / 50;

export function fanRecord(wasm) {
  if (!wasm.sight_fan) return undefined;
  return [wasm.sight_fan(0), wasm.sight_fan(1), wasm.sight_fan(2)];
}

function admissible(data, findings) {
  if (!Array.isArray(data) || data.length !== 3 || !data.every(Number.isFinite)) return false;
  return (data[0] === UNSET || findings.has(38)) && (data[1] === UNSET || findings.has(40)) &&
    (data[2] === 0 || findings.has(41));
}

function recoverReadings(wasm,data,findings) {
  const left = findings.has(38) && Number.isFinite(data?.[0]) ? data[0] : UNSET;
  if (!wasm.sight_restore(left,UNSET,0)) wasm.sight_restore(UNSET,UNSET,0);
  if (findings.has(40) && Number.isFinite(data?.[1])) wasm.sight_restore(wasm.sight_fan(0),data[1],0);
}

export function restoreFan(wasm, saved, findings) {
  if (!wasm.sight_restore) return;
  const data = saved?.sightFan;
  if (admissible(data, findings) && wasm.sight_restore(...data)) return;
  if (data !== undefined) {
    recoverReadings(wasm,data,findings);
    return;
  }
  // A completed old reading proves that the hand and seat were registered.
  // Preserve the original testimony when the older performance passed the grate.
  const left = findings.has(38) ? LEFT : UNSET;
  const right = findings.has(40) ? RIGHT : UNSET;
  const kept = findings.has(41) && left !== UNSET && right !== UNSET;
  wasm.sight_restore(left, right, kept ? 3 : 0);
}

export function surveyObservation(scene,w,id) {
  if (!w.sight_fan) return null;
  if (scene === 38 && id === 10) return "Mara closes one blade against the sight from the witness chair. The painted glove sits higher than the frayed cuff.";
  if (scene === 40 && id === 8) return "The second blade folds against the first. On the turned glass a boot nail and the little tear in Silvio’s cuff stand apart.";
  if (scene !== 41 || (id !== 15 && id !== 16)) return null;
  return readCrossing(w);
}

function readCrossing(w) {
  const who = w.sight_fan(2);
  if (who === 1) return "The book clerk presses his seal over the rope scar. He brings his book to Silvio with his writing hand outside his pocket.";
  if (who === 2) return "Mara presses her own loft tape over the rope scar. She puts the folded rule in her sleeve and goes to ask Silvio herself.";
  if (w.sight_fan(3) < 0) return "One line can run through two galleries. The chair and the prompt desk each have a sight for Mara’s folding rule.";
  if (!w.sight_fan(5)) return w.sight_fan(4)<46?
    "The two scratches cross the inspector’s writing rail. There is a boot nail at the desk, but no torn cuff. Mara can take that sight again.":
    "The scratches pass above the bell loft. At the old chair the dark glove was paint; the threads on the other edge caught the light.";
  return "The two scratches meet over the prompter’s box. The cord by its sill has a little square of cloth caught in it.";
}

export function surveyRest(scene,wasm) {
  if (!wasm.sight_fan) return null;
  if (scene===38 && wasm.sight_fan(0)<0) return [231,"The brass blade beside the chair has a sight at either end. Mara puts her eye to the nearer one."];
  if (scene===40 && wasm.sight_fan(1)<0) return [238,"At the desk the sight opens the other way. The frayed edge and the boot nail have traded places."];
  if (scene===41 && wasm.sight_fan(2)===0) return [221,"Two pinholes in the drawing bear little cuts of a chair and a writing desk. Mara sets down the folded rule."];
  return null;
}
