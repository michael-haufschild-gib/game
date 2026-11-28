export function projectionSize(bounds,playing) {
  const ratio = Math.min(globalThis.devicePixelRatio || 1, 1.6, 1800 / Math.max(bounds.width, 1));
  const width = Math.max(1, Math.round(bounds.width * ratio));
  const height = Math.max(1, Math.round(bounds.height * ratio));
  const viewWidth = Math.max(playing ? 375 : 550, Math.min(960, 540 * width / height));
  return {width,height,viewWidth};
}
export function viewport(canvas, center = 480, playing = false) {
  const bounds = canvas.getBoundingClientRect();
  const {width,height,viewWidth}=projectionSize(bounds,playing);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const viewHeight = height * viewWidth / width;
  return {
    x: center - viewWidth / 2,
    center,
    y: 423 - viewHeight * 0.78,
    w: viewWidth,
    h: viewHeight,
    scale: bounds.width / viewWidth,
    pixelScale:width/viewWidth,
  };
}

export function coordinates(event, canvas, view) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: view.x + (event.clientX - bounds.left) / view.scale,
    y: view.y + (event.clientY - bounds.top) / view.scale,
    radius: Math.max(22 / view.scale, 15),
    screenX:(event.clientX-bounds.left)/view.scale-view.w/2,
  };
}
