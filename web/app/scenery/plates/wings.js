// Light coordinates are measured on the finished art in fractions of 100.
// Aperture dimensions and the independent sources share this scene order.
const records = [
  [
    ["plates/limbo",62,54.6],["limbo/understudy-bare",6,75],["limbo/stairs",17,27],
    ["limbo/chalk",85,14],["limbo/sump",14,45],["limbo/usher",81,28],["limbo/rail",18,19],
  ],[
    ["plates/lust",80,36.7],["lust/widow",82,24],["lust/whisper",12,59],["lust/lovers",79,17],
    ["lust/wedding",17,30],["lust/reply",79,38],["lust/after",14,17],
  ],[
    ["plates/gluttony",17.2,59.6],["gluttony/breadline",17,48],["gluttony/ladle",82,30],
    ["gluttony/grease",14,22],["gluttony/mouths",91,22],["gluttony/charity",22,25],["gluttony/portion",78,28],
  ],[
    ["plates/greed",72.4,43.7],["greed/casting",18,30],["greed/lever",82,17],["greed/wheel",20,25],
    ["greed/office",74,42],["greed/marks",18,55],["greed/price",76,24],
  ],[
    ["plates/wrath",86.4,51.3],["wrath/mills",17,30],["wrath/faces",79,25],["wrath/boards",21,17],
    ["wrath/fury",79,31],["wrath/cord",15,20],["wrath/witness",84,32],
  ],[
    ["plates/heresy",19.5,55.4],["heresy/cleared",17,31],["heresy/scriptures",81,26],
    ["heresy/clerk",16,28],["heresy/water",77,12],["heresy/prompter",20,43],["heresy/summons",77,26],
  ],[
    ["plates/violence",71.5,42.6],["violence/hands",18,26],["violence/ash",78,20],
    ["violence/brake",26,32],["violence/sill",74,26],["violence/traverse",21,28],["violence/door",82,25],
  ],[
    ["plates/fraud",16.6,28.5],["fraud/plate",17,15],["fraud/ink",81,23],["fraud/fold",20,17],
    ["fraud/forger",74,31],["fraud/debt",19,42],["fraud/hand",77,26],
  ],[
    ["plates/treachery",17.4,51.3],["treachery/spoon",84,32],["treachery/crack",16,32],
    ["treachery/frame",80,22],["treachery/line",21,27],["treachery/light",80,36],["treachery/stroke",18,17],
  ],[["plates/square",34.8,15]],
];
export function wing(scene) {
  return records[Math.floor(scene/7)]?.[scene%7] ?? records.at(-1)[0];
}
