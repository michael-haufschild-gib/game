use super::floe::Leaf;
use super::passage::{IN,OUT,SEAM,grade,upper};
use crate::core::props::Point;
pub(super) const JOURNEY:f32=1093.;
pub(super) const CATCH:f32=42.;
pub(super) const CHUTE:f32=1105.;
pub(super) fn gutter(x:f32)->f32{369.+(CHUTE-x)*0.047}
fn toward(a:Point,b:Point,u:f32)->Point{Point::new(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u)}
fn lip(x:f32)->Point{Point::new(x,gutter(x)-1.4)}

#[derive(Clone,Copy)]
pub(super) struct Work{
    pub(super) side:u8,pub(super) trim:f32,pub(super) leaf:Leaf,pub(super) bruise:i8,
    pub(super) route:u8,pub(super) turn:f32,pub(super) walk:f32,
    pub(super) holder:u8,pub(super) transfer:f32,pub(super) rolling:u8,
    pub(super) nut:f32,pub(super) speed:f32,pub(super) calls:u8,
    pub(super) event:u8,pub(super) revision:u32,
}
impl Work{
    pub(super) const NEW:Self=Self{side:0,trim:0.10,leaf:Leaf::REST,bruise:0,
        route:0,turn:0.,walk:0.,holder:0,transfer:0.,rolling:0,nut:CHUTE,speed:0.,calls:0,event:0,revision:0};
    pub(super) fn note(&mut self,event:u8){self.event=event;self.revision=self.revision.wrapping_add(1);}
    pub(super) fn person(self,grey:bool)->Point{
        let travel=if grey&&self.route==2{0.}else{self.walk};
        let from=if grey{33.}else{-9.};
        let x=from+travel+if grey{(travel-JOURNEY+16.).clamp(0.,16.)}else{0.};
        let y=self.leaf.surface(from)+(grade(x)-self.leaf.surface(from))*(travel/85.).min(1.);
        Point::new(x,y)
    }
    fn resting_hand(self,grey:bool)->Point{
        let p=self.person(grey);
        let turn=if self.route==2{0.}else{(self.walk/32.).min(1.)};
        let offset=if grey{15.-26.*turn}else{11.};
        let hand=Point::new(p.x+offset,p.y-47.);
        if self.route!=2{return hand;}
        if grey{return toward(hand,lip(CATCH),self.turn);}
        toward(hand,lip(CHUTE),((self.walk-JOURNEY+48.)/48.).clamp(0.,1.))
    }
    pub(super) fn palm(self,grey:bool)->Point{
        let mut hand=self.resting_hand(grey);
        let progress=if self.route>0 && self.turn<1.{self.turn}else{1.-self.transfer};
        if progress<1.{
            let reach=(progress*std::f32::consts::PI).sin();
            let mut open=toward(hand,self.resting_hand(!grey),reach*0.5);
            open.y-=4.2*reach;
            return open;
        }
        if self.transfer<0. && grey!=(self.holder==1){hand.y-=(-self.transfer*std::f32::consts::PI).sin()*5.2;}
        hand
    }
    pub(super) fn loose(&mut self,route:u8){self.route=route;self.bruise=0;self.note(3+route);}
    pub(super) fn answer(&mut self,grey:bool){
        if self.walk!=JOURNEY || self.transfer!=0. || self.rolling!=0{return;}
        self.calls=self.calls.saturating_add(1);
        if self.route==2 {self.rolling=1;self.note(8);return;}
        if grey== (self.holder==1) {self.transfer=1.;self.note(7);}else{self.transfer = -1.;self.note(6);}
    }
    fn return_nut(&mut self,dt:f32){
        if self.rolling!=1{return;}
        // A solid rolling body on the shallow return, with rolling resistance.
        self.speed+=(565.*0.047/1.4-2.2-0.0028*self.speed*self.speed)*dt;
        self.nut=(self.nut-self.speed*dt).max(CATCH);
        if self.nut==CATCH{self.rolling=2;self.speed=0.;self.holder=1;self.note(9);}
    }
    pub(super) fn step(&mut self,dt:f32,actor:Point,ground:bool){
        if self.side>0 && !(IN-43. ..=OUT+43.).contains(&actor.x){self.side=0;}
        if self.side>0 && actor.y>upper(actor.x)+19.{self.side=3;}
        let heel=(ground && self.side>0 && actor.y>upper(actor.x)+15.).then_some(actor.x);
        let remaining=(1.-self.walk/58.).max(0.);
        let grey=if self.route==2{1.}else{remaining};
        self.leaf.advance(dt,self.trim,heel,[3.*remaining,7.*grey]);
        if self.route==0{return;}
        self.turn=(self.turn+dt*0.87).min(1.);
        if self.turn<1.{return;}
        self.walk=(self.walk+dt*if self.route==1{67.}else{82.}).min(JOURNEY);
        if self.transfer>0.{
            self.transfer=(self.transfer-dt*1.08).max(0.);
            if self.transfer==0.{self.holder=1-self.holder;self.note(10);}
        }else if self.transfer<0.{
            self.transfer=(self.transfer+dt*1.08).min(0.);
        }
        self.return_nut(dt);
    }
}
pub(super) fn feet()->Point{
    Point::new(crate::physics::traverse::actor_get(0)-SEAM,crate::physics::traverse::actor_get(1))
}
