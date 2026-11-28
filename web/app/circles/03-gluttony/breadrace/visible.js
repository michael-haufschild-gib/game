import { lettering } from "./words.js";

const sacks=[
  ["One-stitch sack","One dark stitch shows in the burlap below its gathered mouth."],
  ["Two-stitch sack","Two dark stitches show in the burlap below its gathered mouth."],
  ["Three-stitch sack","Three dark stitches show in the burlap below its gathered mouth."],
];
const tags=sacks.map(([name],i)=>[name+" tag","The little brass face bears the word "+lettering[i]+"."]);
const stock=[
  ["Coarse-mesh basket","Wide diamonds show through the wire. A loop rises above its wicker rim."],
  ["Fine-mesh basket","The strands lie close together beneath the wicker rim. A loop rises above it."],
  ...sacks,
  ["Bypass gate","An upright metal grip stands beside the water channel."],
  ...tags,
  ["Delivery slip","A sheet of paper shows beneath the lifted bar of the receipt stand."],
  ["Miller’s sample glass","A folded scrap of paper rests beside the low cup. Its glass side shows the waterline."],
  ["Upstream basket hook","The first brass pin hangs over the channel on a short cord."],
  ["Weighing hook","A brass pointer and a pale mark sit beside the downstream hanger."],
  ["Wooden feeder","Its wooden mouth widens above the millrace. A short lip projects beneath it."],
];

export function breadraceWords(prop){
  return stock[prop.id];
}
