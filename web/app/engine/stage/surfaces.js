import { blankTexture, movingTexture, texture, upload } from "../gpu/device.js";
import { bindGroup } from "../gpu/pipelines.js";
import { backdrops } from "./plates.js";

// A painted plane: a static image, or a surface {image, revision, damage}
// that reports when and where it was repainted.
function paintedPlane(device, source, label) {
  const surface = source.image ? source : { image: source, revision: 0 };
  const gpu = texture(device, surface.image, label);
  let painted = surface.revision;
  return {
    view: gpu.createView(),
    update() {
      if (surface.revision === painted) return;
      if (surface.damage) upload(device, gpu, surface.image, surface.damage);
      painted = surface.revision;
    },
    close() { gpu.destroy(); },
  };
}

// The 128 x 24 cells of both water reaches: r the working canal, g the rear reach.
function heightField(device) {
  const gpu = device.createTexture({
    label: "Water heights", size: [128, 24], format: "rg32float",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  });
  const cells = new Float32Array(128 * 24 * 2);
  return {
    view: gpu.createView(),
    write(surface, river) {
      for (let i = 0; i < 128 * 24; i++) {
        cells[2 * i] = surface ? surface[i] : 0;
        cells[2 * i + 1] = river ? river[i] : 0;
      }
      device.queue.writeTexture({ texture: gpu }, cells, { bytesPerRow: 128 * 8 }, [128, 24]);
    },
    close() { gpu.destroy(); },
  };
}

// Group 1 of every stage pass. Rebuilds its bind group only when a texture
// behind it was replaced (a resized plane, a new pair of backcloths).
export function stageSurfaces(device, layout, { stage, composer, smoke }) {
  const company = movingTexture(device, "Moving company and machinery");
  const people = movingTexture(device, "Performers in front of the working scenery");
  const planes = [["flies", "Close fly scenery"], ["upstage", "People moving behind the working set"],
    ["recess", "Landscape behind the torn backcloth"], ["firelight", "Gas seen through the stove iron"]]
    .map(([name, label]) => paintedPlane(device, stage[name], label));
  const masks = texture(device, stage.masks.image, "Mapped open water behind the crossing");
  const heights = heightField(device);
  let paper = blankTexture(device, "Board fibre (neutral)");
  const back = backdrops(composer);
  let group = null;
  function build() {
    const [near, far] = back.views;
    const [flies, upstage, recess, gas] = planes.map((plane) => plane.view);
    const views = [near, company.view, far, smoke.density, flies, people.view, upstage,
      masks.createView(), gas, recess, heights.view, paper.createView()];
    group = bindGroup(device, layout, views.map((view, binding) => [binding, view]), "Painted stage surfaces");
  }
  return {
    company, people, back, heights,
    get group() { return group; },
    setPaper(image) { paper.destroy(); paper = texture(device, image, "Board fibre"); group = null; },
    update(setting, plateIndex, damage) {
      let changed = back.update(setting);
      const resized = company.refresh(stage.plane, damage.plane);
      changed = people.refresh(stage.people, damage.people) || resized || changed;
      if (stage.masks.update(plateIndex)) upload(device, masks, stage.masks.image);
      for (const plane of planes) plane.update();
      if (changed || !group) build();
      return resized;
    },
    close() {
      company.close(); people.close(); masks.destroy(); heights.close(); paper.destroy(); back.close();
      for (const plane of planes) plane.close();
    },
  };
}
