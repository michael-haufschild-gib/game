import { localWind } from "../airborne/sources.js";
import { coldAt } from "./temperature.js";

export const cloudsPerBreath=12;
const lifetime=1.34;

function charge(frame,mouth,cold){
  const {effort,out}=frame.respiration;
  const speed=43+39*effort+16*out;
  return {x:mouth.x,y:mouth.y,age:0,radius:1.6,depth:0,
    vx:mouth.nx*speed+(frame.locomotion?.vx??0),vy:mouth.ny*speed+3,
    mass:cold*(.26+.27*effort)*(.55+.45*out)};
}

function carry(p,dt,room,reduced){
  const drag=1.95,wind=localWind(room,p.x),relax=-Math.expm1(-dt*drag);
  if(!reduced){
    p.x+=wind*dt+(p.vx-wind)*relax/drag;
    p.y+=-12*dt+(p.vy+12)*relax/drag;
  }
  p.vx+=(wind-p.vx)*relax;p.vy+=(-12-p.vy)*relax;
  p.age+=dt*(reduced?2.8:1);
  p.radius=2+p.age*7.1;
  const young=Math.min(1,p.age/.13);
  p.depth=p.mass*young*Math.max(0,1-p.age/lifetime)**1.34;
}

export class Condensation{
  constructor(){this.clouds=[];this.reservoir=0;}
  age(frame,dt){
    for(let i=this.clouds.length-1;i>=0;i--){
      const p=this.clouds[i],cold=coldAt(frame,p.x,p.y);
      carry(p,dt,frame,frame.reducedMotion);
      p.mass*=Math.exp(-dt*2.6*(1-cold));
      if(p.age>=lifetime)this.clouds.splice(i,1);
    }
  }
  update(frame,mouth){
    const dt=Math.max(0,frame.dt??0);
    if(dt>=lifetime){this.clouds.length=0;this.reservoir=0;return this.clouds;}
    this.age(frame,dt);
    const cold=mouth && !mouth.submerged?coldAt(frame,mouth.x,mouth.y):0;
    const out=frame.respiration?.out??0;
    if(!cold || !out || frame.reducedMotion){this.reservoir=0;return this.clouds;}
    this.reservoir+=dt*out*(8.5+frame.respiration.effort*3.5);
    while(this.reservoir>=1){
      const p=charge(frame,mouth,cold);
      if(this.clouds.length===cloudsPerBreath)this.clouds.shift();
      this.clouds.push(p);this.reservoir--;
    }
    return this.clouds;
  }
}
