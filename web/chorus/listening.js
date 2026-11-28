const EAR=["blue earpiece","public trumpet"];
const QUIET=new Map([
  [7,["Toma puts the blue wool to his ear. “She only said it into this. I had my foot on the lift.”",
    "Rosina catches the skin of the trumpet with her palm. “That’s my voice up here, all right. I didn't give them a turn.”"]],
  [10,["Toma lays Mara’s thumb against the collar. There’s a small draft where the leather has split.",
    "Rosina stands at the trumpet end. “From the stalls it sounds as if I stood up to sing.”"]],
  [12,["The tenor has to take the step below his usual note. The fall did something to his breathing.",
    "Rosina can get a higher reed to speak without drawing another breath. She used to teach the fly girls in their dinner hour."]],
  [36,["Toma shows the clerk where the spring would lie under his thumb. It shuts of its own accord.",
    "“The other one can go on for years,” the keeper says. Rosina asks him for the felt."]],
  [54,["Toma sets a chair at the distance of the stair and sits down to listen.",
    "The fly girl lays three fingers on the rehearsal board. Her thumb stays in the air for the rest."]],
  [63,["A fly girl has come down from the loft to carry the cue into the street.",
    "The clerk looks over his glasses, then moves the public reading to give the singers room."]],
]);
export function readHorn(wasm,kind,room){
  if(kind!==1001&&kind!==1002)return "";
  const port=kind-1001;
  const hits=wasm.resonance_rake(room,port,0);
  if(!hits)return QUIET.get(room)?.[port]??"The membrane lies still.";
  const echoes=wasm.resonance_rake(room,port,1);
  const first=wasm.resonance_rake(room,port,3);
  const other=wasm.resonance_rake(room,1-port,3);
  const teeth=hits===1?"One scratch":hits+" scratches";
  const start=teeth+" on the "+EAR[port]+". ";
  if(echoes)return start+"The shallower return has cut the soot from the opposite side.";
  if(other===0)return start+"The other roller has stayed clean.";
  return start+(first<other?"The first tooth comes before the one on the other roller.":"Its first tooth comes after the one on the other roller.");
}
