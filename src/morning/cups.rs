//! The fruit seller still draws water for two. Positions are on the original
//! 1536 × 1024 courtyard painting, including the mouth of its real stone spout.
use std::cell::Cell;

const TAP: f32 = 309.;
const FULL: f32 = 0.89;
const FIRST: Cup = Cup::new(359., 698.);
const SECOND: Cup = Cup::new(391., 699.);
const FILL: Cup = Cup::new(TAP, 665.);
const TIP: Cup = Cup::new(332., 681.);
const HELD: Cup = Cup::new(399., 672.);
const KEEP: usize = 11;
const TIMES: [f32; 12] = [1.2, 0., 1.4, 1.1, 1.55, 0., 2.8, 1.3, 1.2, 1., 1.2, 0.];

#[derive(Clone, Copy)]
struct Cup {
    x: f32,
    y: f32,
    tilt: f32,
}
impl Cup {
    const fn new(x: f32, y: f32) -> Self {
        Self {x,y,tilt:0.}
    }
    fn go(self, to: Self, u: f32) -> Self {
        let t = u*u*(3.-2.*u);
        Self {x:self.x+(to.x-self.x)*t, y:self.y+(to.y-self.y)*t-9.*(4.*t*(1.-t)),
            tilt:self.tilt+(to.tilt-self.tilt)*t}
    }
    fn wrist(self) -> Self {
        // The handle is twelve picture units right of the lip, five below it.
        let (s,c)=self.tilt.sin_cos();
        Self::new(self.x+12.*c-5.*s,self.y+12.*s+5.*c)
    }
    fn catch(self, stream:f32)->f32 {
        if self.y<625. || self.y>703. {return 0.;}
        let width=10.*self.tilt.cos().max(0.);
        if width<=0. || (self.x-TAP).abs()>=width{return 0.;}
        stream
    }
}

#[derive(Clone,Copy,Default)]
struct Yard {
    phase: usize,
    age: f32,
    water: [f32;2],
}
impl Yard {
    fn valid(self)->bool {
        if self.phase>KEEP || !(0. ..=18.).contains(&self.age)
            || !self.water.iter().all(|v|(0. ..=FULL).contains(v)){return false;}
        let [first,second]=self.water;
        if self.phase>=2 && first!=FULL{return false;}
        let amount=match self.phase {
            0..=3=>second==0.,
            6=>second==FULL,
            8..=11=>second<=0.001,
            _=>true,
        };
        let age=match self.phase {
            1|5|7=>true,
            KEEP=>self.age==0.,
            i=>self.age<=TIMES[i],
        };
        amount && age
    }
    fn progress(self)->f32 {
        (self.age/TIMES[self.phase].max(0.01)).clamp(0.,1.)
    }
    fn cups(self)->[Cup;2] {
        let t=self.progress();
        let tipped=Cup{tilt:-1.69,..TIP};
        let a=match self.phase {
            0=>FIRST.go(FILL,t),1=>FILL,2=>FILL.go(FIRST,t),
            10=>FIRST.go(HELD,t),11=>HELD,_=>FIRST,
        };
        let b=match self.phase {
            4=>SECOND.go(FILL,t),5=>FILL,6=>FILL.go(TIP,t),
            7=>TIP.go(tipped,t),8=>tipped.go(SECOND,t),_=>SECOND,
        };
        [a,b]
    }
    fn wrist(self)->Cup {
        let [a,b]=self.cups();
        match self.phase {
            3=>a.wrist().go(b.wrist(),self.progress()),
            4..=8=>b.wrist(),
            9=>b.wrist().go(a.wrist(),self.progress()),
            _=>a.wrist(),
        }
    }
    fn step(&mut self,dt:f32,head:f32) {
        if self.phase==KEEP || head<=0. {return;}
        let stream=0.48*head.sqrt();
        for (cup,volume) in self.cups().into_iter().zip(self.water.iter_mut()){
            let capacity=cup.tilt.cos().max(0.);
            let spill=(*volume-capacity).max(0.).min(dt*1.3);
            *volume=(*volume+dt*cup.catch(stream)-spill).clamp(0.,FULL);
        }
        self.age=(self.age+dt).min(18.);
        let ready=match self.phase {
            1=>self.water[0]>=FULL,5=>self.water[1]>=FULL,
            7=>self.progress()>=1. && self.water[1]<=0.001,
            _=>self.progress()>=1.,
        };
        if ready {self.age=0.;self.phase+=1;}
    }
}
thread_local!{static YARD:Cell<Yard>=Cell::default();}

pub(super) fn flow(dt:f32,angle:f32){
    let mut yard=YARD.get();
    yard.step(dt,(1.-angle.cos())*0.5);
    YARD.set(yard);
}
#[unsafe(no_mangle)]
pub extern "C" fn morning_yard_restore(phase:u32,age:f32,a:f32,b:f32)->u32{
    let next=Yard{phase:phase as usize,age,water:[a,b]};
    if !next.valid(){return 0;}
    YARD.set(next);
    1
}
#[unsafe(no_mangle)]
pub extern "C" fn morning_yard(field:u32)->f32{
    let y=YARD.get();
    match field {
        0=>y.phase as f32,1=>y.age,2=>y.water[0],3=>y.water[1],
        4=>y.wrist().x,5=>y.wrist().y,
        6..=11=>{
            let c=y.cups()[((field-6)/3) as usize];
            [c.x,c.y,c.tilt][((field-6)%3) as usize]
        }
        12=>y.cups().iter().find(|c| c.catch(1.)>0.).map_or(704.,|c|c.y+1.),
        _=>0.,
    }
}
