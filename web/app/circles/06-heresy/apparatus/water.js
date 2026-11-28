import { waterJar, waterStrip } from "./outlines.js";
import { paintSurface } from "../../../effects/water/vessel.js";
import { inletX,jarLine,seenFromHood,surfaceAt } from "../waterfolio/surface.js";
import { grain, linear, path, placement, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { desk, leaf, peg, slate, tail, witness } from "./archive.js";
import { fragment,jarWriting,joinedLeaf,readingGlass } from "../waterfolio/ink.js";
import { relay,returnCock } from "../waterfolio/iron.js";

const JAR=new Path2D(waterJar.svg);
const STRIP=new Path2D(waterStrip.svg);

function vessel(ctx,s,t,line,images) {
  const jar=s.props[6],ring=s.props[7];
  ctx.save();ctx.clip(JAR);
  ctx.fillStyle="rgba(167,178,169,.16)";ctx.fillRect(389,293,104,106);
  const wet=linear(ctx,[0,jar.y],[0,398],[[0,"rgba(147,174,161,.56)"],[1,"rgba(51,76,73,.79)"]]);
  if(s.water>0)paintSurface(ctx,[[389,line[0][1]],...line,[494,line.at(-1)[1]]],403,wet,"rgba(199,213,188,.67)");
  stroke(ctx,[[393,ring.y+1],[406,ring.y],[434,ring.y+1],[467,ring.y-1],[485,ring.y]],"#d1b698",1.4);
  grain(ctx,JAR,t);ctx.restore();
  ctx.strokeStyle="#b7b4a3";ctx.lineWidth=1.7;ctx.stroke(JAR);
  stroke(ctx,[[397,311],[395,341],[398,365]],"rgba(225,223,201,.63)",1.7);
  jarWriting(ctx,s,images);
}

function strip(ctx,s,p,t) {
  placement(ctx,p,()=>{
    path(ctx,STRIP,"#87725c",rubbedEdge(s,p));grain(ctx,STRIP,t);
    fragment(ctx,p.id-3,-2,3,7.7,"#2d2320");
    const nick=p.id===3?-16:11;
    stroke(ctx,[[nick-4,6],[nick,3],[nick+3,7]],"#483729",1.1);
  });
}

export function waterWrites(ctx,s,t) {
  const [tap,,slit,a,b,guide,jar,,ruleA,ruleB]=s.props;
  if(!ruleB)return;
  const line=jarLine(jar.y,s.basins?.[0]),images=seenFromHood(s,line);
  desk(ctx,[280,721,411],t);slate(ctx,[528,295,171,106],t);
  timber(ctx,[300,252],[355,252],5,t);peg(ctx,tap);tail(ctx,s,tap);
  stroke(ctx,[[324,255],[325,274],[404,277],[404,301]],"#97826a",5);
  if(s.flow>.008){
    stroke(ctx,[[404,301],[404.5,313],[inletX,surfaceAt(line,inletX)]],`rgba(175,197,180,${Math.min(.84,s.flow*4)})`,1+s.flow*3.1);
  }
  vessel(ctx,s,t,line,images);
  returnCock(ctx,s);relay(ctx,s,t);tail(ctx,s,slit);
  for(const p of [ruleA,ruleB]){
    const nick=p.id===8?-16:11;
    stroke(ctx,[[p.x-30,p.y],[p.x+26,p.y]],s.feederDepth?"#dbc399":"#947e64",1.5);
    stroke(ctx,[[p.x+nick-4,p.y+6],[p.x+nick,p.y+3],[p.x+nick+3,p.y+7]],"#d4bb97",1.25);
  }
  strip(ctx,s,a,t);strip(ctx,s,b,t);leaf(ctx,s,guide,t);witness(ctx,guide);
  readingGlass(ctx,s,images);joinedLeaf(ctx,s);
}
