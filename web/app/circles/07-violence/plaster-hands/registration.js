import { cutout } from "../../../scenery/kit/contact-surfaces.js";

// Each pin, wrist and contact is measured in its original 256 px plate.
// The solid geometry also gives an unpainted/undecoded cast a real outline.
const cast=(pin,wrist,touch,scale,angle,profile)=>({pin,wrist,touch,scale,angle,shape:cutout(profile)});
export const hands=[
  cast([205,36],[49,195],[54,205],.205,-.05,
    "M9 196Q18 161 34 146L43 113Q41 82 60 60L94 31 116 12Q132-4 140 6Q148 25 130 44L111 70 151 50 187 31Q207 14 222 26Q234 34 222 51Q240 41 245 61Q250 76 239 85Q253 94 240 116Q247 133 231 153L206 168 164 182 126 209 107 216 78 252 45 236 17 229Z"),
  cast([58,52],[45,213],[48,217],.19,-.22,
    "M3 208Q15 180 11 154L14 109Q20 89 28 71L37 42Q45 12 65 18Q83 26 77 47L64 82Q54 98 68 103Q101 92 130 78L150 68 174 44 196 15Q211 3 224 15Q226 22 218 34L194 78 210 55Q231 22 246 34Q257 44 247 62L236 83Q243 98 223 120L210 143Q204 160 179 170L147 187 111 205 87 223 71 244 41 235 15 224Z"),
  cast([252,36],[26,200],[29,198],.175,-.13,
    "M3 181Q29 169 45 145L71 110 85 91 107 71 128 62 141 52 165 46 180 37 210 30 237 30 251 29 253 37Q251 48 235 53L214 55 184 65 164 77Q190 75 201 85Q213 97 195 109Q205 120 188 134Q196 144 174 153L138 160 115 173 96 173Q78 190 55 223L32 228 9 216Z"),
];
export const handCast=p=>p?.kind===608?hands[p.id-6]:null;
export function stagePoint(p,at){
  const s=handCast(p),dx=(at[0]-s.pin[0])*s.scale,dy=(at[1]-s.pin[1])*s.scale;
  const c=Math.cos(s.angle),t=Math.sin(s.angle);
  return [p.x+dx*c-dy*t,p.y+dx*t+dy*c];
}
export function paperPoint(p,x,y){
  const s=handCast(p),dx=(x-p.x)/s.scale,dy=(y-p.y)/s.scale;
  const c=Math.cos(s.angle),t=Math.sin(s.angle);
  return [s.pin[0]+dx*c+dy*t,s.pin[1]-dx*t+dy*c];
}
export function register(ctx,p){
  const s=handCast(p);
  ctx.translate(p.x,p.y);ctx.rotate(s.angle);ctx.scale(s.scale,s.scale);ctx.translate(-s.pin[0],-s.pin[1]);
}
export const magnification=1.38;
export const lampOffset=[-11.25,11.25];
