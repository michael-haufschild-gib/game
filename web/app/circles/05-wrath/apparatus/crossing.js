import { vane, paddle } from "./outlines.js";
import { grain, lampGlow, linear, oval, path, placement, rivet, rubbedEdge } from "../../../scenery/kit/material.js";
import { notch, rope, timber } from "../../../scenery/kit/workshop.js";
import { bollard, cleatTail, documentSlip, ferry, flowLines, mooring, wake } from "./river.js";

const VANE=new Path2D(vane.svg);
const PADDLE=new Path2D(paddle.svg);

export function reach(ctx,state,texture) {
  const [line,helm,hitch,boat,near,far,landing]=state.props;
  const t=state.reducedMotion?0:state.time;
  flowLines(ctx,[310,341,345,49],.7,t,"rgba(204,187,157,.35)");
  flowLines(ctx,[295,382,122,27],-.55,t,"rgba(199,181,147,.43)");
  for(const post of [near,far,landing]) bollard(ctx,post,texture);
  mooring(ctx,line,{x:boat.x+15,y:boat.y-6},4+state.feederDepth*7);
  if(!hitch.state) mooring(ctx,hitch,{x:boat.x-35,y:boat.y-4},2);
  cleatTail(ctx,state,hitch,texture);
  wake(ctx,boat.x,boat.y+13,Math.abs(state.shadowX),t);
  ferry(ctx,boat,texture,boat.angle);
  placement(ctx,helm,()=>{
    ctx.rotate((state.targetX-.5)*1.2);
    path(ctx,VANE,"#7f6352",rubbedEdge(state,helm));grain(ctx,VANE,texture);rivet(ctx,0,0,2.2);
  });
  oval(ctx,line.x,line.y,5,2.7,"#caad84");
  if(landing.interactive) lampGlow(ctx,landing.x,landing.y,22,.34);
  documentSlip(ctx,{x:boat.x+7,y:boat.y-7},texture);
}

function wheel(ctx,prop,texture) {
  ctx.save();
  ctx.translate(prop.x,prop.y);
  ctx.rotate(prop.angle);
  for(let i=0;i<10;i++){
    ctx.rotate(Math.PI/5);
    timber(ctx,[0,0],[0,-31],3.2,texture);
    timber(ctx,[-5,-28],[7,-32],5.3,texture);
  }
  ctx.beginPath();ctx.arc(0,0,23.5,0,Math.PI*2);
  ctx.lineWidth=3;ctx.strokeStyle="#876a54";ctx.stroke();
  rivet(ctx,0,0,4.6);
  ctx.restore();
}

function race(ctx,a,b,texture) {
  timber(ctx,[a,348],[b,346],6,texture);
  timber(ctx,[a-4,378],[b+7,373],7,texture);
  timber(ctx,[b-7,375],[b+5,421],6,texture);
}

export function mills(ctx,state,texture) {
  const [divider,paddle,first,second,ladder,cross,center]=state.props;
  const t=state.reducedMotion?0:state.time;
  race(ctx,397,526,texture);race(ctx,547,645,texture);
  flowLines(ctx,[401,348,123,22],state.shadowX,t,"#928d79");
  flowLines(ctx,[551,348,87,23],state.targetX,t,"#928d79");
  for(const w of [first,second]){
    timber(ctx,[w.x,w.y],[w.x-9,418],7,texture);
    wheel(ctx,w,texture);
  }
  rope(ctx,[[first.x,first.y-5],[second.x,second.y-5],[ladder.x+9,294],[ladder.x+9,ladder.y]],1.6);
  for(const dx of [-9,9]) rope(ctx,[[ladder.x+dx,289],[ladder.x+dx,ladder.y+1]],1.4);
  for(let y=ladder.y-3;y>295;y-=13) timber(ctx,[ladder.x-9,y],[ladder.x+9,y],3.6,texture);
  bollard(ctx,cross,texture);bollard(ctx,center,texture);
  placement(ctx,paddle,()=>{path(ctx,PADDLE,"#896b51",rubbedEdge(state,paddle));grain(ctx,PADDLE,texture);});
  timber(ctx,[368,366],[503,366],5,texture);
  notch(ctx,431,370);
  placement(ctx,divider,()=>{ctx.rotate((state.feederDepth-.5)*.8);path(ctx,VANE,linear(ctx,[0,-9],[0,26],[[0,"#b89974"],[1,"#745a44"]]),rubbedEdge(state,divider));});
  if(ladder.interactive) lampGlow(ctx,ladder.x,ladder.y,19,.32);
}
