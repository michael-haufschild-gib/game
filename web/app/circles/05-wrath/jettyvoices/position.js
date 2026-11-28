// The limestone reveal rises beside the eastern pier. A listener under its
// lintel can hear the decaying bronze through the arcade and the open door.
const pier=35*960+29;
export function earshot(n,source,ear){
  const [x,y]=source,dx=x-ear[0],d=Math.hypot(dx,(y-ear[1])*.88);
  const screen=(x-pier)*(ear[0]-pier)<0;
  const tower=n.role==="tongue";
  const reach=tower?365:205,range=1/Math.sqrt(1+(d/reach)**2);
  const across=screen?(tower?.76:.42):1;
  return {gain:n.power*range*across,pan:.83*Math.tanh(dx/(tower?248:145)),
    hz:590+(tower?1970:2800)*across*range**.27,echo:tower?.27:.15};
}
