import { texture,upload } from "./device.js";
import { maskPair } from "../upstage/masks.js";

function paintedPlane(device,surface,name){
  const gpu=texture(device,surface.image,name);
  let painted=surface.revision;
  return {view:gpu.createView(),update(){
    if(surface.revision===painted)return;
    if(surface.damage)upload(device,gpu,surface.image,surface.damage);
    painted=surface.revision;
  },close(){gpu.destroy();}};
}

export function rearScenery(device,stage,wing,firelight) {
  const masks=maskPair();
  const mask=texture(device,masks.image,"Mapped open water behind the crossing");
  const company=paintedPlane(device,stage,"People moving behind the working set");
  const recess=paintedPlane(device,wing,"Landscape behind the torn backcloth");
  const gas=paintedPlane(device,firelight,"Emitting gas seen through photographed stove iron");
  return {
    mask:mask.createView(),company:company.view,recess:recess.view,gas:gas.view,
    update(index) {
      if(masks.update(index))upload(device,mask,masks.image);
      company.update();recess.update();gas.update();
    },
    close(){mask.destroy();company.close();recess.close();gas.close();},
  };
}
