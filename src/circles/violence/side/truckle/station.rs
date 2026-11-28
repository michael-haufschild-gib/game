use super::{BED,ward::{Ward, SEAM, HATCH}};
use crate::{core::props::{Handle, Point, Pose, Prop}, core::side_stage::{beside,Fittings}, core::station::Station, physics::traverse::actor_get};

struct Shelter(u32);
fn pieces(scene:u32) -> &'static [u16] {
    if scene==45 { &[4000,4001,4002,4004,4005,4006,4007] } else { &[4003,4005,4006] }
}
pub(crate) fn attach(scene:usize,base:Box<dyn Station>) -> Box<dyn Station> {
    if matches!(scene,45|46) { beside(base,Shelter(scene as u32)) } else { base }
}
fn hand() -> Point {
    Point::new(actor_get(0)-SEAM+15.*actor_get(5),actor_get(1)-40.)
}
fn shown(s:&Ward,scene:u32,k:u16) -> bool {
    let owns=(scene==45)==(s.wrist(k).x<0.);
    match k {
        4000 => !s.invited,
        4001 => s.route==0 && s.recoil==0. && s.x < HATCH+3.,
        4002 => s.transfer < 1.,
        4003 => s.route==0 && s.transfer==1. && s.x >= HATCH-3.,
        4004 => s.transfer==1. && s.route==0,
        4005|4006 => s.dock()!=0 && s.route==0 && owns,
        _ => s.resting==1.,
    }
}
fn handle(k:u16) -> Handle {
    match k {4001|4003=>Handle::Rail,4005=>Handle::Loose,_=>Handle::Touch}
}
impl Shelter {
    fn kind(&self,id:u32)->Option<u16> {pieces(self.0).get(id as usize).copied()}
    fn offset(&self)->f32 {(self.0 as f32-46.)*960.}
    fn reachable(&self,s:&Ward,k:u16)->bool {
        shown(s,self.0,k) && hand().distance(s.piece(k))<65.
    }
}
impl Fittings for Shelter {
    fn count(&self)->u32 {pieces(self.0).len() as u32}
    fn prop(&self,id:u32)->Option<Prop> {
        let k=self.kind(id)?;
        Some(BED.with_borrow(|s|{
            let xy=s.piece(k);
            let visible=shown(s,self.0,k);
            let mut p=Prop::material(k,Point::new(xy.x-self.offset(),xy.y),false,visible);
            p.visible=visible;
            p.handle=Some(handle(k));
            if s.grip.is_some_and(|(held,_)|held==k) {p.pose=Pose::Held;}
            p
        }))
    }
    fn inspect(&mut self,id:u32) {
        let Some(k)=self.kind(id) else {return};
        BED.with_borrow_mut(|s|{if self.reachable(s,k) {s.touch(k);}});
    }
    fn grab(&mut self,id:u32) {
        let Some(k)=self.kind(id) else {return};
        BED.with_borrow_mut(|s|{
            if handle(k)!=Handle::Touch && self.reachable(s,k) {s.take(k);}
        });
    }
    fn drag(&mut self,p:Point) {
        let at=Point::new(p.x+self.offset(),p.y);
        if at.valid() && hand().distance(at)<75. { BED.with_borrow_mut(|s| s.guide(at)); }
    }
    fn release(&mut self) {
        BED.with_borrow_mut(|s|{
            let detached=s.grip.is_some_and(|(_,at)|hand().distance(at)>=75.);
            s.let_go(detached);
        });
    }
    fn cancel(&mut self) {BED.with_borrow_mut(|s|s.let_go(true));}
}
