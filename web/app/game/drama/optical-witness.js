function giveLine(play,index,role,label,line,additional) {
  const beats=play.beats.map((beat,i)=>i===index?[{...beat[0],role,label,line}]:beat);
  return {...play,cast:{...play.cast,...additional},beats};
}

export function sightedPlay(play,wasm) {
  if (!play || (play.scene!==41 && play.scene!==55)) return play;
  const keeper=wasm?.sight_fan?.(2);
  if (keeper!==1 && keeper!==2) return play;
  if (play.scene===41 && keeper===1) return giveLine(play,0,"clerk","Hold the two sightlines open for the book clerk",
    "The clerk lays his thumb on the pin. “From your box you could see the lower rail.” Silvio uncovers his wrist. “I could see a pair of hands on it. I rang.”",{clerk:806});
  if (play.scene===41) return giveLine(play,0,"silvio","Lay Mara’s loft tape against Silvio’s burned wrist",
    "Mara opens her rule on the scar. “Anyone in your box could see the hands on the rail.” He takes his sleeve out of her fingers. “I saw them. I rang.”",{});
  if (keeper===1) return giveLine(play,2,"clerk","Bring the clerk’s open sight-rule to Silvio at the paper rack",
    "The clerk has brought his book. “Where shall I put my name?” he asks Silvio. “Under mine. You wrote down what I told you.” They bend together to lift the rack.",{clerk:804});
  return giveLine(play,2,"silvio","Unfold Mara’s loft tape beside Silvio’s clean paper",
    "Mara sets her red tape beside his wrist. “They’ll ask which of us was up there.” He sets a second sheet beside the first. “They can ask both.”",{});
}

export function holdForWitness(wasm,scene,choices,state) {
  if (scene!==41 || choices?.length || wasm?.sight_fan?.(2)!==0) return;
  state.marks=[];
  for (const p of state.players) {p.active=false;p.pose="wait";}
}
