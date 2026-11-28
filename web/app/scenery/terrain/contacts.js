// Read in the same order as the physical fittings in each circle. Contacts are
// selected from the material meeting Mara's hand or the object receiving its load.
const fittings = [
  ["brass","hemp","valve","paper","brass","wood","cloth","wood","cloth","cloth","hemp","chain",
    "wood","wood","wood","wood","wood","wood","chain","valve","valve","wood","cloth","brass","wood",
    "wood","wood","brass","chain","wood","brass","wood","paper",
    "brass","cloth","cloth","wood","wood","brass","cloth","cloth","hemp","wood","wood","cloth","wind","wood","paper",
    "brass","brass","chain","wood","brass","brass","valve"],
  [],
  ["cloth","cloth","wood","paper","wood","cloth","cloth","cloth","valve","paper","brass","brass","valve",
    "brass","wood","paper","brass","brass","brass","brass","wood","wood","wood","paper","wood","wood",
    "press","paper","wood","press","press","paper","paper"],
  ["brass","brass","wood","crock","paper","brass","chain","wood","brass","wood","wood","wood","wood",
    "brass","hemp","hemp","hemp","pulley","chain","brass","brass","brass","brass","hemp","chain","brass",
    "wood","wood","brass","wood","paper"],
  ["wood","wood","hemp","wood","valve","wood","wood","wood","wood","wood","chain","brass","wood",
    "wood","wood","valve","wood","hemp","pulley","hemp","wood","cloth","brass","paper"],
  ["wood","brass","cloth","wood","cloth","stone","valve","wood","wood","brass","paper","paper","brass",
    "cloth","wood","paper","wood","paper","cloth","wood","valve","valve","paper","brass","paper",
    "brass","paper","wood","paper","paper","wood","brass","chain","paper","hemp","brass","brass",
    "wood","wood","brass","cloth","brass","cloth"],
  ["hemp","wood","hemp","wood","wood","wood","chain","brass","stone","brass","hemp","valve","valve",
    "wood","hemp","wood","brass","cloth","hemp","wood","wood","hemp","wood","wood","valve","chain","wood","wood"],
  ["paper","wood","wood","brass","paper","press","brass","brass","brass","paper","paper","valve","paper",
    "paper","brass","wood","brass","wood","paper","brass","brass","wood","paper","press","press","press",
    "paper","brass","wood","wood","paper","paper","cloth"],
  ["brass","brass","paper","brass","ice","brass","brass","brass","brass","wood","wood","wood","brass",
    "wood","hemp","ice","ice","wood","valve","press","wood","paper","paper","paper","wood","press","paper",
    "wood","paper","wood","chain","cloth","valve","press","paper","chain","valve","wood","chain","paper","brass"],
  ["paper","brass","brass","paper","paper","press","press","press","brass","brass","brass",
    "brass","brass","brass","paper","paper","paper","paper","paper","paper","brass","brass","cloth"],
  ["wood","brass","brass","wood","wood","cloth","brass","wood","wood","wood","wood","wood","wood",
    "cloth","wood","wood","chain","brass","hemp","brass","brass","wood","wood"],
  ["valve","wood","wood","chain","hemp","brass","wood"],
  ["crock","cloth","wood","brass","wood","broth","crock","crock","wood","wood","brass","brass",
    "wood","wood","wood","brass","wood","wood","wood","hemp","wood","cloth","cloth","wood"],
  ["wood","brass","wood","chain","cloth","chain","hemp","pulley","wood","hemp","hemp","pulley","wood","stone","wood","hemp","wood"],
  ["wood","paper","wood","brass","brass","wood","wood","brass","brass","wood","brass","pulley","wood","hemp","wood","cloth","paper","cloth"],
  ["hemp","brass","brass","hemp","cloth","wood","cloth"],
  ["cloth","pulley","brass","hemp","pulley","wood"],
  ["hemp","brass","brass","chain","wood"],
  ["crock","wood","wood","wood","crock","wood","wood","crock","cloth","cloth","wood","cloth",
    "wood","cloth","hemp","crock","cloth","brass"],
  ["cloth","hemp","paper","cloth","cloth","brass","wood"],
  ["cloth","cloth","brass","brass","wood"],
  ["brass","chain","brass","wood","wood","hemp","brass","wood","wood","pulley","brass","wood","wood","brass","wood"],
];

export function placedSound(event) {
  const kind=event.propKind;
  const area=Math.floor(kind/100), index=kind%100;
  const material=fittings[area]?.[index] ?? (event.mode==="carry"?"wood":"hemp");
  const load=Math.max(0,Math.min(1,event.load ?? 0.35));
  if(kind===303 && event.seated)return ["folio/nested",.57,event.worldX];
  const name={ice:"foley/ice",pulley:"pulley"}[material] ?? "material/"+material;
  return [name,0.44+load*0.36,event.worldX];
}
