// Two short clauses, with a rest before he admits that the drawer sticks.
const openings=[.18,.42,.66,.94,1.23,1.51,2.08,2.32,2.61];
export function openingAt(age){
  if(age>2.86)return 0;
  let open=0;
  for(const vowel of openings)open=Math.max(open,1-Math.abs(age-vowel)/.115);
  return open;
}
