use super::floe::Leaf;
use super::people::{CATCH,CHUTE,JOURNEY,Work};
pub(super) const N:usize=16;
pub(super) fn fields(s:Work)->[f32;N]{
    [s.side.into(),s.trim,s.leaf.depth[0],s.leaf.depth[1],s.leaf.speed[0],s.leaf.speed[1],
        s.bruise.into(),s.route.into(),s.turn,s.walk,s.holder.into(),s.transfer,
        s.rolling.into(),s.nut,s.speed,s.calls.into()]
}
fn byte(v:f32,max:u8)->Option<u8>{
    (v.fract()==0. && (0. ..=f32::from(max)).contains(&v)).then_some(v as u8)
}
fn course(s:Work)->bool{
    if s.route==0{return s.turn==0. && s.walk==0. && s.calls==0;}
    s.bruise==0 && (s.walk==0. || s.turn==1.) && (s.calls==0 || s.walk==JOURNEY)
}
fn walnut(s:Work)->bool{
    if s.rolling==1{return s.route==2 && s.calls==1 && s.holder==0 && s.transfer==0. && s.nut>CATCH;}
    if s.rolling==2{return s.route==2 && s.calls==1 && s.holder==1 && s.transfer==0. && s.nut==CATCH && s.speed==0.;}
    let hands=s.route==1 && s.calls>0 || s.holder==0 && s.transfer==0. && s.calls==0;
    hands && s.nut==CHUTE && s.speed==0.
}
pub(super) fn read(a:[f32;N],frontier:u32)->Option<Work>{
    if !a.iter().all(|v|v.is_finite()) || frontier<58{return None;}
    let bruise=byte(a[6]+1.,3)? as i8-1;
    let s=Work{side:byte(a[0],3)?,trim:a[1],leaf:Leaf{depth:[a[2],a[3]],speed:[a[4],a[5]]},
        bruise,route:byte(a[7],2)?,turn:a[8],walk:a[9],holder:byte(a[10],1)?,transfer:a[11],
        rolling:byte(a[12],2)?,nut:a[13],speed:a[14],calls:byte(a[15],255)?,..Work::NEW};
    let floats=s.leaf.depth.iter().all(|v|(-1. ..=42.).contains(v)) &&
        s.leaf.speed.iter().all(|v|v.abs()<=130.);
    let ratios=[s.trim,s.turn].into_iter().all(|v|(0. ..=1.).contains(&v)) && (-1. ..=1.).contains(&s.transfer);
    let travel=(0. ..=JOURNEY).contains(&s.walk) && (CATCH..=CHUTE).contains(&s.nut) && (0. ..=92.).contains(&s.speed);
    let reached=(frontier>=59 || s.side!=2 && s.route!=2) && (frontier>=60 || s.calls==0);
    (reached && floats && ratios && travel && course(s) && walnut(s)).then_some(s)
}
