use super::material::xy;
use crate::core::props::Point;

const FOOT: f32=14.;
const LEFT:f32=24.;
const RIGHT:f32=936.;

#[derive(Clone,Copy)]
pub(super) struct Luggage {
    pub(super) at:Point,
    pub(super) speed:f32,
}

impl Default for Luggage{
    fn default()->Self{Self{at:xy(327.,409.),speed:0.}}
}
impl Luggage {
    fn ground(x:f32)->f32{crate::physics::traverse::working_floor(11,x)-FOOT}

    pub(super) fn put(&mut self,at:Point){
        let x=at.x.clamp(LEFT,RIGHT);
        self.at=xy(x,at.y.clamp(100.,Self::ground(x)));
        self.speed=0.;
    }

    pub(super) fn fall(&mut self,dt:f32){
        let floor=Self::ground(self.at.x);
        if self.at.y>=floor{return;}
        self.speed=(self.speed+565.*dt).min(330.);
        self.at.y=(self.at.y+self.speed*dt).min(floor);
        if self.at.y>=floor{self.speed=0.;}
    }

    pub(super) fn read(x:f32,y:f32,speed:f32)->Option<Self>{
        let floor=Self::ground(x);
        let sound=(LEFT..=RIGHT).contains(&x) && (100. ..=floor).contains(&y)
            && (0. ..=330.).contains(&speed) && (y<floor || speed==0.);
        sound.then_some(Self{at:xy(x,y),speed})
    }
}
