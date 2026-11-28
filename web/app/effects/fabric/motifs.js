import { ink, rows, stroke, surface } from "./stitch.js";

function sleeve(ctx, fabric) {
  for (const v of [0.76, 0.81, 0.96]) ink(ctx, fabric, [[0.04,v],[0.48,v+0.013],[0.97,v]], "#a48c6d", 0.8);
  ink(ctx, fabric, [[0.27, 0.04],[0.19, 0.28],[0.24, 0.53],[0.19, 0.74]], "#ccb18c", 0.65);
  for (const v of [0.86, 0.93]) {
    const [x, y] = surface(fabric, 0.75, v);
    ctx.fillStyle = "#ae976f";
    ctx.fillRect(x - 0.7, y - 0.6, 1.5, 1.3);
  }
}

function banner(ctx, fabric) {
  for (const u of [0.12,0.88]) stroke(ctx, rows(fabric,u), "#927448", 1);
  const rim = "#a38656";
  ink(ctx,fabric,[[0.18,0.73],[0.49,0.79],[0.82,0.73]],rim,1.2);
  ink(ctx,fabric,[[0.35,0.47],[0.48,0.36],[0.60,0.47],[0.48,0.58],[0.35,0.47]],rim,0.8);
  for (let i = 0; i < 9; i++) {
    const [x, y] = surface(fabric, (i + 0.5) / 9, 1);
    stroke(ctx, [[x,y],[x - 0.4,y + 2 + (i * 5) % 7]], rim, 0.9);
  }
}

function gauze(ctx, fabric) {
  for (const u of [0.06,0.14,0.28,0.44,0.65,0.8,0.93]) {
    stroke(ctx, rows(fabric,u), "rgba(197,184,156,.40)", 0.55);
  }
  for (let i = 1; i < 13; i++) {
    const v = i / 13;
    ink(ctx, fabric, [[0.03,v],[0.37,v+0.013],[0.92,v]], "rgba(192,174,141,.36)", 0.6);
  }
}

function proof(ctx, fabric) {
  ink(ctx,fabric,[[0.12,0.17],[0.68,0.17]],"#5c4534",1.65);
  for (let i = 0; i < 9; i++) {
    const v = 0.29 + i * 0.058;
    ink(ctx,fabric,[[0.14,v],[0.4,v+0.007],[0.71 + ((i * 7) % 5) * 0.04,v]],"#5c4b39",0.8);
  }
  ink(ctx,fabric,[[0.65,0.88],[0.74,0.85],[0.82,0.88]],"#884a38",1);
}
export const motifs = [null, sleeve, banner, gauze, proof];
