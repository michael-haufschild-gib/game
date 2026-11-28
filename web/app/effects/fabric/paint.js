import { motifs } from "./motifs.js";
import { dot, rows, stroke } from "./stitch.js";

const fabrics = [
  [], ["#785749","#8b6d55","#594239"], ["#493338","#613d3b","#35282c"],
  ["rgba(122,124,111,.34)","rgba(164,153,129,.32)","rgba(106,103,89,.34)"],
  ["#b59b71","#c0a67e","#9d825e"],
];
const point = (p, i) => [p[2*i], p[2*i+1]];

function fasten(ctx, f) {
  const spread = f.kind === 2 || f.kind === 3;
  const span = spread ? f.width * 0.55 : 7;
  stroke(ctx,[[f.x-6,0],[f.x-1,f.y-18],[f.x,f.y]],"rgba(33,27,25,.66)",1.5);
  stroke(ctx,[[f.x-5.7,0],[f.x-0.7,f.y-18]],"rgba(171,142,110,.34)",0.6);
  stroke(ctx,[[f.x-span,f.y],[f.x+span,f.y]],"#342b26",3.6);
  stroke(ctx,[[f.x-span,f.y-0.8],[f.x+span-1,f.y-0.8]],"#967d5c",0.75);
  const anchors = spread ? [0, f.cols-1] : [Math.floor(f.cols/2)];
  for (const i of anchors) {
    const [x,y] = point(f.points,i);
    dot(ctx,x,y,1.7,"#342b27");
    dot(ctx,x-0.4,y-0.4,0.7,"#c1a178");
  }
}

function hemp(ctx, f) {
  const line = Array.from({ length: f.rows }, (_, i) => point(f.points,i));
  stroke(ctx,line,"#342b26",4.7);
  stroke(ctx,line,"#8a7656",2.6);
  ctx.setLineDash([1.2,2.7]);
  stroke(ctx,line,"#b49b73",1.5);
  ctx.setLineDash([]);
  const [x,y] = line.at(-1);
  for (const d of [-1,0,1]) stroke(ctx,[[x+d,y-1],[x+2*d,y+4+(d+1)%2]],"#a48d65",0.9);
}

function nap(ctx, points, seed, pile) {
  const [a,b,,d] = points;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const downX = d[0] - a[0], downY = d[1] - a[1];
  ctx.beginPath();
  for (let i=0; i<4; i++) {
    const u = ((seed * 11 + i * 17) % 29) / 38;
    const v = ((seed * 7 + i * 5) % 21 + 1) / 23;
    const x = a[0] + u*dx + v*downX, y = a[1] + u*dy + v*downY;
    ctx.moveTo(x,y);
    ctx.lineTo(x+dx*0.13,y+dy*0.13+pile);
  }
  ctx.lineWidth = 0.65;
  ctx.strokeStyle = "rgba(224,204,168,.42)";
  ctx.stroke();
}

function panel(ctx, f, row, col) {
  const a = row * f.cols + col;
  const points = [a,a+1,a+1+f.cols,a+f.cols].map((i) => point(f.points,i));
  const tilt = (points[2][0]-points[1][0]) * 0.10;
  const shade = Math.max(0,Math.min(2,(col + Math.round(tilt) + (row === 0 ? 1 : 0))%3));
  ctx.fillStyle = fabrics[f.kind][shade];
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i=1;i<4;i++) ctx.lineTo(...points[i]);
  ctx.closePath();
  ctx.fill();
  if (f.kind !== 3) nap(ctx,points,row*3+col,f.kind===4 ? 0.1 : 0.7);
}

function cloth(ctx, f) {
  for (let row=0; row<f.rows-1; row++) {
    for (let col=0; col<f.cols-1; col++) panel(ctx,f,row,col);
  }
  stroke(ctx,rows(f,0),"rgba(202,173,134,.77)",0.9);
  stroke(ctx,rows(f,1),"rgba(36,28,26,.82)",1.2);
  motifs[f.kind](ctx,f);
}

export function paintFabric(ctx, fabric) {
  ctx.save();
  ctx.lineCap="round";
  ctx.lineJoin="round";
  if (fabric.kind === 0) hemp(ctx,fabric);
  else cloth(ctx,fabric);
  fasten(ctx,fabric);
  ctx.restore();
}
