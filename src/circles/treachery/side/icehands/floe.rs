//! Two ends of a floating ice leaf. Each end sinks until it has displaced
//! its share of the load. Elastic bending transmits force to the other end.
pub(super) const WEST: f32 = -72.;
pub(super) const EAST: f32 = 56.;
#[derive(Clone, Copy)]
pub(super) struct Leaf {
    pub(super) depth: [f32; 2],
    pub(super) speed: [f32; 2],
}
impl Leaf {
    pub(super) const REST: Self = Self { depth: [7.408,19.592],speed:[0.;2] };
    pub(super) fn surface(self,x:f32)->f32{
        let u=((x-WEST)/(EAST-WEST)).clamp(0.,1.);
        452.+self.depth[0]+u*(self.depth[1]-self.depth[0])
    }
    pub(super) fn level(self)->f32 { self.depth[0]-self.depth[1] }
    pub(super) fn advance(&mut self,dt:f32,trim:f32,foot:Option<f32>,resident:[f32;2]){
        let mut displaced=[resident[0]+17.*trim,resident[1]+17.*(1.-trim)];
        if let Some(x)=foot.filter(|x|(WEST..=EAST).contains(x)){
            let u=(x-WEST)/(EAST-WEST);
            displaced[0]+=12.*(1.-u);displaced[1]+=12.*u;
        }
        let bend=self.level()*10.;
        for (i,load) in displaced.into_iter().enumerate(){
            let elastic=if i==0{-bend}else{bend};
            self.speed[i]+=(45.*(load-self.depth[i])+elastic-12.*self.speed[i])*dt;
            self.depth[i]+=self.speed[i]*dt;
        }
    }
}
