use super::{HAND,WORK,Hold};
use super::passage::{IN,OUT,SEAM,upper};
use super::people::{JOURNEY,Work,feet};
use crate::core::props::{Handle,Point,Pose,Prop};
use crate::core::side_stage::{Fittings,beside};
use crate::core::station::Station;

const WEST:&[u16]=&[4100,4102,4103];
const EAST:&[u16]=&[4101,4104,4107];
const TABLE:&[u16]=&[4105,4106];
struct Under(u32);
pub(crate) fn attach(scene:usize,base:Box<dyn Station>)->Box<dyn Station>{
    if (58..=60).contains(&scene){beside(base,Under(scene as u32))}else{base}
}
impl Under{
    fn parts(&self)->&'static [u16]{match self.0{58=>WEST,59=>EAST,_=>TABLE}}
    fn offset(&self)->f32{self.0 as f32*960.-SEAM}
}
fn handle(k:u16)->Handle{match k{4102|4103=>Handle::Rail,4104=>Handle::Loose,_=>Handle::Touch}}
fn wrist(s:Work,k:u16)->Point{
    match k{
        4100=>Point::new(IN+7.,upper(IN+7.)-42.),4101=>Point::new(OUT-7.,383.),
        4102=>Point::new(-96.+35.*s.trim,406.),4103=>Point::new(-17.,s.leaf.surface(-17.)-39.),
        4104=>Point::new(68.,s.leaf.surface(47.)-41.),
        4105=>s.palm(false),4106=>s.palm(true),_=>Point::new(42.,419.),
    }
}
fn shown(s:Work,k:u16)->bool{
    match k{
        4100|4101=>true,4102..=4104=>s.route==0,
        4105=>s.walk==JOURNEY,4106=>s.walk==JOURNEY && s.route==1,
        _=>s.route==2,
    }
}
fn contact(s:Work,k:u16,at:Point)->bool{
    let p=feet();let height=p.y-at.y;
    let mode=crate::physics::traverse::actor_get(4) as u8;
    let supported=matches!(mode,0..=2|8);
    let below=!matches!(k,4102..=4104) || (s.side>0 && p.y>upper(p.x)+6.);
    below && supported && (p.x-at.x).abs()<=38. && (0. ..=96.).contains(&height)
}
fn close(s:&mut Work,h:Hold){
    if h.kind==4102 {s.note(2);return;}
    if h.kind==4103 && h.at.x< -31.{
        if s.leaf.level().abs()<3.1 {s.loose(1);return;}
        s.bruise=if s.leaf.level()>0.{1}else{-1};
    }else if h.kind==4104 && h.at.distance(s.palm(true))<13.{
        if s.leaf.level()>6. && feet().x>=54.{s.loose(2);return;}
        s.bruise=2;
    }else{return;}
    let kick=usize::from(h.kind!=4103);
    s.leaf.speed[kick]+=7.5;s.note(3);
}
impl Fittings for Under{
    fn count(&self)->u32{self.parts().len() as u32}
    fn prop(&self,id:u32)->Option<Prop>{
        let k=*self.parts().get(id as usize)?;let s=WORK.get();
        let grip=HAND.get().filter(|h|h.kind==k);
        let at=grip.map_or_else(||wrist(s,k),|h|h.at);
        let visible=shown(s,k);
        let mut p=Prop::material(k,Point::new(at.x-self.offset(),at.y),false,visible);
        p.visible=visible;p.handle=Some(handle(k));
        if grip.is_some(){p.pose=Pose::Held;}
        Some(p)
    }
    fn grab(&mut self,id:u32){
        let Some(&k)=self.parts().get(id as usize) else{return};
        let s=WORK.get();let at=wrist(s,k);
        if handle(k)!=Handle::Touch && shown(s,k) && contact(s,k,at){
            HAND.set(Some(Hold{kind:k,at,trim:s.trim}));
        }
    }
    fn drag(&mut self,p:Point){
        let Some(mut h)=HAND.get() else{return};
        let at=Point::new(p.x+self.offset(),p.y);let mut s=WORK.get();
        if !at.valid() || !contact(s,h.kind,at){return;}
        h.at=match h.kind{
            4102=>{s.trim=((at.x+96.)/35.).clamp(0.,1.);wrist(s,h.kind)}
            4103=>Point::new(at.x.clamp(-38.,-17.),wrist(s,h.kind).y),_=>at,
        };
        WORK.set(s);HAND.set(Some(h));
    }
    fn release(&mut self){
        let Some(h)=HAND.take() else{return};
        let mut s=WORK.get();
        if contact(s,h.kind,h.at){close(&mut s,h);}else if h.kind==4102{s.trim=h.trim;}
        WORK.set(s);
    }
    fn cancel(&mut self){
        if let Some(h)=HAND.take() && h.kind==4102{let mut s=WORK.get();s.trim=h.trim;WORK.set(s);}
    }
    fn inspect(&mut self,id:u32){
        let Some(&k)=self.parts().get(id as usize) else{return};
        let mut s=WORK.get();
        if !shown(s,k) || !contact(s,k,wrist(s,k)){return;}
        match k{
            4100|4101=>{s.side=if k==4100{1}else{2};s.note(1);}
            4105|4106=>s.answer(k==4106),
            _=>{}
        }
        WORK.set(s);
    }
}
