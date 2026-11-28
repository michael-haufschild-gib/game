import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { rope,timber } from "../../../scenery/kit/workshop.js";
import { brass,roller,ruled,shape,stairLatch,taper } from "./hardware.js";
function apron(c,ink){
  const route=[[752,423],[802,473],[922,473],[957,423]];
  shape(c,"M752 423 957 423 922 473 802 473Z","#3d342c","#7d6954",ink);
  for(const x of [806,827,852,881,914])stroke(c,[[x,426],[x+5,472]],"#534435",.9);
  for(let i=1;i<route.length;i++)timber(c,route[i-1],route[i],6,ink);
  for(const [x,y] of [[764,435],[780,451],[796,467],[926,467],[936,452],[947,438]]){
    stroke(c,[[x-4,y],[x+4,y]],"#c3ac88",1.6);
  }
}
function table(c,ink){
  for(const [start,end,width] of [
    [[792,381],[916,381],6],[[812,382],[812,467],7],[[905,382],[910,468],6],
    [[801,458],[868,384],4.8],[[802,446],[888,434],3],[[799,443],[877,443],2.8],
  ])timber(c,start,end,width,ink);
  stroke(c,[[809,451],[813,453],[815,451],[817,453]],"#c3ae8c",1.6);
  for(const x of [854,857])stroke(c,[[x,430],[x+4,422]],"#d0b99b",1);
}
function needles(c,s){
  const reach=803+66*s.bridge,slider=834+88*s.draw;
  rope(c,[[770,345],[771,370],[781,385],[781,400],[slider,399]],1.4);
  for(const [x,y] of [[771,358],[781,390]])stroke(c,[[x-1,y],[x+2,y+2]],"#b06347",1.8);
  roller(c,781,386,s.draw*5);
  stroke(c,[[reach,441],[reach+4,435],[slider-3,409]],"#b59e79",1.6);
  brass(c,reach,443);stroke(c,[[reach-5,446],[reach+6,438]],"#d2b588",2);
  stroke(c,[[slider-4,402],[slider-5,393],[slider-7,389]],"#302925",1.65);
  stroke(c,[[slider+3,403],[slider+5,400],[slider+6,397]],"#362c26",1.4);
  oval(c,slider,405,8,4.3,"#927756");stroke(c,[[slider-5,404],[slider+5,404]],"#ddc49a",1.3);
}
function hands(c,r,ink){
  const s=r.promptwalk;
  const band=s.lower.at(-1)??0,hand=859+band*3;
  shape(c,`M855 361 Q862 358 ${hand+4} 365 l-1 5 -5 -2 -6 2 -3 -3Z`,"#b69879","#765e4c",ink);
  stroke(c,[[hand+8,358],[hand-3,376]],"#cebd9b",1.5);
  stroke(c,[[hand-3,376],[hand-4,379]],"#44362b",1.25);
  shape(c,"M876 361 q8 -2 10 3 l-2 5 -3 -2 -5 1 -4 -3Z","#a78c70","#6e5948",ink);
}
function strips(c,s,ink){
  shape(c,"M828 382 933 380 935 400 829 403Z","#ceba93","#947c60",ink);
  ruled(c,834,389,88,s.upper,6.4);ruled(c,834,398,88,s.lower,6.2);
  const mark=834+88*.505;
  rivet(c,mark,378,2);stroke(c,[[mark,379],[mark,383]],"#493c31",1.5);
  stroke(c,[[830,408],[932,405]],"#927d61",2.2);
}
export function desk(c,r,ink){
  const s=r.promptwalk;
  apron(c,ink);table(c,ink);taper(c,810,363);
  hands(c,r,ink);strips(c,s,ink);needles(c,s);
  const tongue=934+Math.min(1,s.draw)*4;
  stroke(c,[[tongue,396],[941,399],[944,417]],s.paired?"#d1b786":"#836c53",1.4);
  stairLatch(c,442,s.paired||s.prior&&"wedge",ink);
}
