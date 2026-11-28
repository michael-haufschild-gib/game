import { bar,box,oval } from "../../../scenery/kit/contact-surfaces.js";
export function promptwalkDistance(p,props,x,y){
  const q=[x,y],a=p.x,b=p.y;
  switch(p.kind){
    case 1900:return box(q,a-8,b-5,a+8,b+5);
    case 1901:return bar(q,[a-8,b+3],[a+7,b-3],6);
    case 1902:return box(q,a-8,b-5,a+8,b+5);
    case 1903:return oval(q,a,b,10,4);
    case 1904:return box(q,a-5,b-5,a+5,b+3);
    case 1905:return bar(q,[a-7,b+4],[a+7,b-5],7);
    case 1906:return box(q,a-8,b-4,a+8,b+5);
    default:return Infinity;
  }
}
