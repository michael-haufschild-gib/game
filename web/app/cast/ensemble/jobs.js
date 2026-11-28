// Period, walking distance, working hand destination, depth of knee bend,
// forward weight, stride length and the role's rest after the work stroke.
const jobs = {
  welcome: [18,58,27,-39,3,3,12,.27], fold: [12.4,38,13,-30,19,4,10,.15],
  listen: [16.5,52,9,-64,4,1,14,.25], trimLamp: [20,66,18,-54,12,4,14,.31],
  serve: [16,57,24,-34,15,4,12,.12], taste: [12.7,42,9,-56,18,3,13,.20],
  haul: [20.6,68,18,-27,16,7,16,.16], survey: [16.8,48,13,-31,19,6,16,.22],
  row: [18.6,60,21,-28,15,6,16,.23], print: [14.5,52,24,-40,12,4,13,.19],
  sew: [15.6,38,11,-38,15,3,11,.25], wring: [17.4,42,18,-39,12,4,13,.29],
  cover: [17.2,43,18,-26,20,3,14,.28], board: [14.2,46,18,-30,13,2,11,.25],
  weave: [21.4,48,14,-28,20,5,13,.28], full: [17.8,46,22,-40,14,6,15,.17],
  read: [21.5,35,15,-49,5,1,13,.37], conduct:[19.3,42,18,-56,3,2,13,.33],
};
const principal = {usher:"welcome",child:"fold",girl:"fold",lover:"listen",tenor:"trimLamp",
  ada:"serve",neri:"taste",carter:"haul",clerk:"survey",bina:"row",printer:"print",lucia:"sew",nella:"weave",orso:"full"};
const reprises = new Map([[6,{usher:"conduct"}],[20,{ada:"wring"}],[30,{ada:"wring"}],
  [34,{ada:"wring"}],[45,{carter:"cover"}],[48,{child:"board"}],[55,{child:"board"}],
  [58,{lucia:"taste"}],[61,{child:"board"}],[63,{ada:"read",clerk:"read",child:"conduct"}]]);
export function work(scene,role){
  const name=reprises.get(scene)?.[role]??principal[role];
  return jobs[name]&&{name,notes:jobs[name]};
}
