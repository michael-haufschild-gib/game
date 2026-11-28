import { houseURL } from "../../../boot/paths.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
const book=imageStock(async key=>{
  const img=new Image();
  img.src=houseURL("app/circles/05-wrath/styx/art/"+key+".webp");await img.decode();return img;
});
export function styxPaper(key){
  const sheet=book.get(key);
  if(!sheet)book.request(key);
  return sheet;
}
const pieces={
  manHead:[42,0,545,528],womanHead:[709,14,581,517],
  manCoat:[0,530,662,687],womanCoat:[673,565,602,649],
};
export function piece(c,key,at){
  const sheet=styxPaper("two-mouths");
  if(!sheet)return false;
  const scale=sheet.width/1290;
  c.drawImage(sheet,...pieces[key].map(n=>n*scale),...at);
  return true;
}
