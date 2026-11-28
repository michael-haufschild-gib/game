import { WIND_LINES, WIND_NAMES } from "../../circles/02-lust/wind-script.js";
import { KITCHEN_LINES, KITCHEN_NAMES } from "../../circles/03-gluttony/kitchen-script.js";
import { LEDGER_LINES, LEDGER_NAMES } from "../../circles/04-greed/ledger-script.js";
import { RIVER_LINES, RIVER_NAMES } from "../../circles/05-wrath/river-script.js";
import { HERESY_LINES, HERESY_NAMES } from "../../circles/06-heresy/apparatus/programme.js";
import { VIOLENCE_LINES, VIOLENCE_NAMES } from "../../circles/07-violence/apparatus/programme.js";
import { FRAUD_LINES, FRAUD_NAMES } from "../../circles/08-fraud/apparatus/programme.js";
import { TREACHERY_LINES, TREACHERY_NAMES } from "../../circles/09-treachery/apparatus/programme.js";
const LIMBO_NAMES = [
  "Drowned Bell",
  "The Understudy’s Seat",
  "Sandbag Stairs",
  "The Chalk Carpenter",
  "Four Feet of Water",
  "The Little Usher",
  "The Uncounted Row",
];

const LIMBO = [
  [
    "Lucia’s shoes are still on the sill. The clerk outside has begun to read.",
    "The page is numbered. Where the lower gallery should be, the numbering skips a line.",
  ],
  [
    "The painted plan ends at the aisle. Beyond the ink, the seats go on.",
    "A tread comes down under the seat. Someone kept climbing here long after the gallery was struck off the plan.",
  ],
  [
    "Two bags on the hauling line. One has a dark wet hem.",
    "The last step comes level. There are small wet footprints all the way up.",
  ],
  [
    "The carpenter’s chalk runs behind the scenery. Somebody has painted over the break.",
    "The hinge clears the cloth. Inside the crawlway the chalk is still on the carpenter’s thumb.",
  ],
  [
    "The gauge says dry. A boot tied high on the wall is floating.",
    "The shelf takes their weight. Silvio watches the boot swing free above the water.",
  ],
  [
    "The usher’s painted hand points upstairs. Light comes through the holes for another arm.",
    "The finger comes down. There is a bright patch on the lower latch where hundreds of hands wore it smooth.",
  ],
  [
    "One more bench is missing. A girl waits in the aisle with her fist full of old tickets.",
    "The girl takes her seat. Beneath the empty copyist’s desk, Mara finds the nick where Lucia cleaned her pen.",
  ],
];

export function storyLine(scene, done) {
  if (scene === 63) return "The clerk is still drawing breath. A corner of wet paper curls against his boot.";
  const chapter = [LIMBO, WIND_LINES, KITCHEN_LINES, LEDGER_LINES, RIVER_LINES, HERESY_LINES, VIOLENCE_LINES, FRAUD_LINES, TREACHERY_LINES][Math.floor(scene / 7)];
  return chapter?.[scene % 7]?.[Number(done)] ?? "";
}

// The street has no native machine to tell it whose hands hold the roll.
function publicReading(j){
  const turns=j.drama.book.get(63)?.length??0;
  if(turns===3)return "Lucia’s shoes stand beside the pages. Ada keeps her thumb on the place while Mara draws up a foot.";
  if(turns===2)return "Ada holds the damp roll. Her husband’s name carries as far as the theatre door.";
  if(turns===1)return "Mara holds the sheet clear of the old ledger. Ada puts out a hand for it.";
  if(!j.findings.has(62) && j.legacyBefore<=62)return "The clerk opens his ledger at the old place. His boot holds down a loose board.";
  return null;
}
// The irreversibly cold silver belongs to the presskeeper across four bays.
export function houseLine(j,scene=j.scene){
  if(scene===57 && j.kitchenExtinguished)return "In the curve of the spoon there is a nailhead and a strip of grey light. The kitchen behind it is gone.";
  if(scene===63 && j.drama.finished(63))return j.drama.play(63).close;
  const reading=scene===63?publicReading(j):null;
  return reading ?? storyLine(scene,j.findings.has(scene));
}

export function readingSeconds(text) {
  return Math.max(3.5, 1.4 + text.split(/\s+/u).length / 2.7);
}

export function sceneName(scene) {
  if (scene === 63) return "The Public Reading";
  const names = [LIMBO_NAMES, WIND_NAMES, KITCHEN_NAMES, LEDGER_NAMES, RIVER_NAMES, HERESY_NAMES, VIOLENCE_NAMES, FRAUD_NAMES, TREACHERY_NAMES][Math.floor(scene / 7)];
  return names?.[scene % 7] ?? "";
}
