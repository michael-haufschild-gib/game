import { shaderSource } from "./shader-source.js";
const shaderFiles = ["world","river","mudcourt","joinery","frost","bronze","costume","shutter","firecurtain","chapel","light","hearth","canal","foreground","air"];

export async function stageShaderSource() {
  const parts = await Promise.all(shaderFiles.map(shaderSource));
  return parts.join("\n");
}

export async function getDevice() {
  if (!navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "low-power" })
    ?? await navigator.gpu.requestAdapter({ featureLevel: "compatibility" });
  if (!adapter) return null;
  return adapter.requestDevice();
}

export async function makePipeline(device, format) {
  const module = device.createShaderModule({ label: "Theatre, light and canal", code: await stageShaderSource() });
  const info = await module.getCompilationInfo();
  const errors = info.messages.filter((item) => item.type === "error");
  if (errors.length) throw new Error(errors.map((e) => `${e.lineNum} ${e.message}`).join("\n"));
  return device.createRenderPipelineAsync({
    label: "Paper stage",
    layout: "auto",
    vertex: { module, entryPoint: "vertex" },
    fragment: { module, entryPoint: "fragment", targets: [{ format }] },
    primitive: { topology: "triangle-list" },
  });
}

export function texture(device, image, label) {
  const target = device.createTexture({
    label,
    size: [image.width, image.height],
    format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  try { upload(device, target, image); }
  catch (error) { target.destroy(); throw error; }
  return target;
}

export function upload(device, target, image, area) {
  const [x,y,width,height] = area ?? [0,0,image.width,image.height];
  device.queue.copyExternalImageToTexture(
    {source:image,origin:[x,y]}, {texture:target,origin:[x,y]}, [width,height],
  );
}

export function movingTexture(device,label) {
  let resource,view;
  return {
    get view(){return view;},
    refresh(image,area){
      if(resource && resource.width===image.width && resource.height===image.height) {
        if(area!==null)upload(device,resource,image,area);
        return false;
      }
      const next=texture(device,image,label);
      const nextView=next.createView();
      resource?.destroy();
      resource=next;
      view=nextView;
      return true;
    },
    close(){resource?.destroy();},
  };
}
