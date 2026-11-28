import { frameCapacity } from "./cadence.js";
import { makePipeline, movingTexture, texture } from "./device.js";
import { performerDamage } from "./performers.js";
import { atmosphere } from "./smoke.js";
import { uniformData } from "./material.js";
import { worldFloats } from "./relief.js";
import { rearScenery } from "./rear.js";

function bind(device, layout, resources) {
  return device.createBindGroup({
    layout,
    entries: resources.map((resource, binding) => ({ binding, resource })),
  });
}

function submit(device, ctx, pipeline, group, commands) {
  const pass = commands.beginRenderPass({
    colorAttachments: [{
      view: ctx.getCurrentTexture().createView(),
      loadOp: "clear", storeOp: "store", clearValue: { r: 0, g: 0, b: 0, a: 1 },
    }],
  });
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, group);
  pass.draw(3);
  pass.end();
  device.queue.submit([commands.finish()]);
}

function backdrops(device, initial) {
  let entries = [];
  let views=[];
  function update(images) {
    const available = new Map(entries.map((slot) => [slot.image, slot]));
    const next = images.map((image) => {
      if (!available.has(image)) available.set(image, { image, gpu: texture(device, image, "Painted wing") });
      return available.get(image);
    });
    if (next.every((entry, i) => entry === entries[i])) return false;
    for (const slot of new Set(entries)) if (!next.includes(slot)) slot.gpu.destroy();
    entries = next;
    views=next.map((slot) => slot.gpu.createView());
    return true;
  }
  update([initial, initial]);
  return { update, get views(){return views;}, close() { for (const slot of new Set(entries)) slot.gpu.destroy(); } };
}

function cutouts(device,stage) {
  const cast=movingTexture(device,"Moving company and machinery");
  const flies=texture(device,stage.flies,"Close fly scenery");
  const people=movingTexture(device,"Performers in front of the working scenery");
  return {
    get bodies(){return cast.view;}, flies:flies.createView(), get people(){return people.view;},
    refresh(){
      const colours=cast.refresh(stage.plane);
      const mask=people.refresh(stage.people,performerDamage(stage.people));
      return colours || mask;
    },
    close(){cast.close();flies.destroy();people.close();},
  };
}

function stageBindings(device,pipeline,buffer,surfaces,air,sampler){
  const {ink,deep,back}=surfaces;
  const layout=pipeline.getBindGroupLayout(0);
  let group;
  return settings=>{
    const changed=back.update(settings.plates);
    const resized=ink.refresh();
    if(resized)air.setFigures(ink.bodies);
    if(changed || resized || !group){
      const [a,b]=back.views;
      group=bind(device,layout,[{buffer},sampler,a,ink.bodies,b,air.density,ink.flies,ink.people,deep.company,deep.mask,deep.recess,deep.gas]);
    }
    return group;
  };
}

export async function gpuRenderer(canvas, device, source,stage) {
  const format = navigator.gpu.getPreferredCanvasFormat();
  const pipeline = await makePipeline(device, format);
  const ctx = canvas.getContext("webgpu");
  ctx.configure({ device, format, alphaMode: "opaque" });
  const values = new Float32Array(worldFloats);
  const buffer = device.createBuffer({
    label:"Theatre camera and incident light",size: values.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const sampler = device.createSampler({ magFilter: "linear", minFilter: "linear" });
  const capacity=frameCapacity(device.queue);
  const ink=cutouts(device,stage);
  const deep=rearScenery(device,stage.upstage,stage.recess,stage.firelight);
  const air = await atmosphere(device);
  const back = backdrops(device, source);
  const bindings=stageBindings(device,pipeline,buffer,{ink,deep,back},air,sampler);
  return {
    mode: "WebGPU",
    get ready(){return capacity.ready;},
    draw(view, state, waves, setting) {
      const group=bindings(setting);
      deep.update(setting.index);
      const sources=uniformData(values, view, state, waves, setting);
      device.queue.writeBuffer(buffer, 0, values);
      const commands = device.createCommandEncoder();
      air.advance(commands, view, state, sources);
      submit(device, ctx, pipeline, group, commands);
      capacity.submitted();
    },
    close() {
      ctx.unconfigure();
      back.close();
      air.close();
      ink.close();
      deep.close();
      buffer.destroy();
    },
  };
}
