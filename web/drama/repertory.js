import { UPPER } from "./upper.js";
import { MIDDLE } from "./middle.js";
import { LOWER } from "./lower.js";

export function storyThreshold(data,position,frontier){
  if(!data)return Math.floor(position/960);
  const value=data.cutover;
  return Number.isInteger(value)&&value>=0&&value<=frontier?value:0;
}

export const REPERTORY = new Map([...UPPER, ...MIDDLE, ...LOWER].map((play) => [play.scene, play]));
export const ROLES = {
  sill: "sill", child: "girl", usher: "usher", ada: "Ada", neri: "Neri",
  silvio: "Silvio", printer: "printer", carter: "carter", lover: "singer",
  lucia: "Lucia", clerk: "clerk",
};

const RETURNS = new Map([
  ["seat", [["low-note", "The usher presses his cheeks together and tries the bassoon note again. The girl makes him do it lower."], ["left-hand", "He has made a little left-handed fiddler of his own and pinned it inside his cuff."]]],
  ["orchestra", [["girl-read", "She reads the folds aloud now. The usher waits over the hard words."], ["trousers", "One tiny member of the orchestra wears a clean new pair of trousers cut from Neri’s bill."]]],
  ["spoon", [["felt-stitch", "The girl reaches past the spoon to feel where the ninth stitch in Ada’s towel changes direction."]]],
  ["wage", [["heard-address", "The carter can now tell you who lived at the address on the back of his wage slip."]]],
  ["prompter", [["hat-back", "The turnip faces the back of his neck now. The clerk writes on without looking up."],["hat-as-proof","The clerk puts a hand over the turnip whenever anybody leans across his book."]]],
  ["boards", [["girl-read", "Both ends of Lucia’s sentence can now be heard from where Mara set the boards down."]]],
  ["trim", [["rest", "In the light from the square the girl can read the folded page herself."]]],
]);

export function aftermath(play, flags) {
  const returnLine = RETURNS.get(play.id)?.find(([flag]) => flags.has(flag));
  return returnLine?.[1] ?? play.close;
}

export function restoreBook(data) {
  const book = new Map();
  if (data?.version !== 1 || !Array.isArray(data.scenes)) return book;
  for (const [scene, event] of REPERTORY) {
    const entry = data.scenes.find((item) => item?.scene === scene);
    if (!Array.isArray(entry?.choices)) continue;
    const choices = [];
    for (const [i, value] of entry.choices.entries()) {
      if (!Number.isInteger(value) || !event.beats[i]?.[value]) break;
      choices.push(value);
    }
    if (choices.length) book.set(scene, choices);
  }
  return book;
}

export function remembered(book) {
  const flags = new Set();
  const gifts = new Map();
  for (const [scene, play] of REPERTORY) {
    for (const [i, pick] of (book.get(scene) ?? []).entries()) {
      const word = play.beats[i][pick];
      if (word.flag) flags.add(word.flag);
      if (word.give) gifts.set(word.object, word.give);
    }
  }
  return { flags, gifts };
}
