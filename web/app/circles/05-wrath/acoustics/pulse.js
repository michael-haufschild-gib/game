// Centre-window RMS of the shipped mono takes, sampled about every 65 ms.
// A covered tube retains the same rhythm at lower pressure.
const takes={
  ada:[2.06676,[0,0,.39,.67,.7,.86,1,.97,.76,.61,.51,.39,.33,.3,.22,.18,.16,.13,.11,.05,0,0,.15,.55,.58,.44,.36,.3,.25,.2,.15,0,0]],
  remi:[1.98948,[0,.33,.5,.56,.53,.55,.59,.58,.49,.51,.57,.54,.26,0,0,.35,.67,.77,.75,.79,.99,1,.94,.74,.6,.49,.42,.37,.25,.07,.03,0]],
  ilda:[1.92,[0,.31,.95,.89,1,.82,.71,.59,.5,.45,.45,.42,.4,.55,.86,.63,.66,.96,.79,.73,.61,.53,.38,.2,.13,.07,.05,.04,.03,.02,0]],
  officer:[1.68444,[0,.14,.27,.72,.91,.72,.4,.02,0,.04,.11,.31,.48,.38,.04,0,.08,.16,.17,.33,.84,1,.81,.49,.12,0,0]],
};
export const duration=role=>takes[role][0];
export function pressure(role,age){
  const [end,points]=takes[role];
  if(age<=0||age>=end)return 0;
  const u=age/end*(points.length-1),i=Math.floor(u),f=u-i;
  return points[i]+f*(points[i+1]-points[i]);
}
