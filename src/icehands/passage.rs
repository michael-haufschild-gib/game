use super::floe::{EAST,Leaf,WEST};
pub(super) const SEAM:f32=59.*960.;
pub(super) const IN:f32= -136.;
pub(super) const OUT:f32=102.;

pub(super) fn upper(x:f32)->f32{
    if x< -119. { return 423.-(x+173.)/3.; }
    if x<0. {return 405.+18.*(x+119.)/119.;}
    423.
}
pub(super) fn span(x:f32,leaf:Leaf)->Option<(f32,f32,f32,f32)>{
    if (IN..WEST).contains(&x){ return Some((IN,WEST,upper(IN),leaf.surface(WEST))); }
    if (WEST..EAST).contains(&x){return Some((WEST,EAST,leaf.surface(WEST),leaf.surface(EAST)));}
    (EAST..OUT).contains(&x).then_some((EAST,OUT,leaf.surface(EAST),423.))
}
pub(super) fn admitted(x:f32,feet:f32,side:u8)->bool{
    side>0 && (feet>upper(x)+2. || side==1&&x<IN+24. || side==2&&x>OUT-24.)
}
pub(crate) fn tread(world:f32,feet:f32)->Option<(f32,f32,f32,f32)>{
    let x=world-SEAM;
    if !(IN..OUT).contains(&x){return None;}
    let s=super::WORK.get();
    if !admitted(x,feet,s.side){return None;}
    span(x,s.leaf).map(|(l,r,a,b)|(l+SEAM,r+SEAM,a,b))
}
pub(crate) fn stoop(world:f32,feet:f32)->bool{
    let x=world-SEAM;
    (WEST-5. ..EAST+7.).contains(&x) && feet>upper(x)+19.
}
pub(super) fn grade(x:f32)->f32{
    if x<116. {return 469.-(x-15.).clamp(0.,101.)*0.65;}
    if x<928. {return 403.35;}
    let stage=(x-960.).clamp(0.,200.);
    let ground=if stage<63.{423.}else{423.-(stage-63.)*27./131.};
    403.35+(ground-403.35)*((x-928.)/86.).clamp(0.,1.)
}
