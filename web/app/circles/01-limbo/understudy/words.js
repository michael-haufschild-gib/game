const labels=[
  ["Eye of the counting cord","The eye slides along its own short splice. Mara can lay its bight over a head or round the worn heel."],
  ["Near brass head","A gilt head in a seat front. Its shank goes right through the timber."],
  ["Far brass head","The second head has the same flattened side as the first. There is a stripe of iron behind it."],
  ["Single iron heel","Two shanks enter this one bent foot. The groove in its lower edge points toward the belaying pin."],
  ["Belaying pin","There is a flat on this pin where the spliced eye used to lie. A little chain goes down to a tread."],
];
export const understudyWords=k=>labels[k-1700];
export function understudyLine(w,k,site,j,placed){
  const f=w.understudy_read;
  if(k!==1700||!placed)return labels[k-1700]?.[1];
  if(f(9))return j.understudy.prior?
    "The cord rounds one foot. The tread lifts off its old wedge. A little heel taps twice on the plank above Mara’s head.":
    "The cord rounds one foot. The tread rises. A little heel taps twice on the plank above Mara’s head.";
  if(f(1))return "The eye fits the pin. There is still a belly in the cord. The pencil stops at the old edge of the plan.";
  if(f(0)===3)return "The cord takes both corners of one iron heel. Its loose eye comes out beside the belaying pin.";
  if(f(0))return "The brass shines where the cord bends across it. The part going to the pencil is almost straight.";
  return "The loose eye slips down against the dry timber. Mara can reach it again from the lower stair.";
}
