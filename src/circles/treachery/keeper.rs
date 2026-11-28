use super::ice::*;
use super::lift::Lift;
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const MIRROR: Point = xy(618., 346.);
const DRAIN: Point = xy(560., 412.);
const PROOF: Point = xy(541., 332.);
const EYE: Point = xy(689., 352.);

#[derive(Clone)]
pub(super) struct Keeper {
    cart: f32,
    proof: bool,
    mirror: f32,
    warm: f32,
    wax: f32,
    released: bool,
    drop: f32,
    read: bool,
    lift: Lift,
}
impl Default for Keeper {
    fn default() -> Self {
        Self {
            cart: 346.,
            proof: false,
            mirror: 0.31,
            warm: 0.,
            wax: 1.,
            released: false,
            drop: 0.,
            read: false,
            lift: Lift::default(),
        }
    }
}
impl Keeper {
    pub(super) fn after_passage() -> [f32; 10] {
        let incoming = (MIRROR.y - DRAIN.y).atan2(MIRROR.x - DRAIN.x);
        let outgoing = (EYE.y - MIRROR.y).atan2(EYE.x - MIRROR.x);
        Self {
            cart: 589.,
            proof: true,
            mirror: (incoming + outgoing) * 0.5,
            warm: 0.,
            wax: 0.,
            released: true,
            drop: 1.,
            read: true,
            lift: Lift {
                lamp: true,
                height: 1.,
            },
        }
        .save()
    }
    fn heat_flux(&self) -> f32 {
        // Area of a circular beam cleared by the translating knife edge.
        let x = ((self.cart - 462.) / 109.).clamp(-1., 1.);
        let uncovered =
            (x.acos() - x * (1. - x * x).sqrt()).mul_add(-1. / std::f32::consts::PI, 1.);
        self.lift.captured() * uncovered
    }
    fn hit(&self) -> f32 {
        let incoming = (MIRROR.y - DRAIN.y).atan2(MIRROR.x - DRAIN.x);
        let outgoing = 2. * self.mirror - incoming;
        if outgoing.cos() < 0.05 {
            return 999.;
        }
        MIRROR.y + (EYE.x - MIRROR.x) * outgoing.tan()
    }
    fn spoon(&self) -> Prop {
        let at = xy(354., 326. + 68. * self.drop);
        tilted(M::Spoon, at, self.drop * 0.83, !self.released, false)
    }
    fn drain(&self) -> Prop {
        let at = xy(DRAIN.x, 341. + 71. * self.drop * self.drop);
        item(M::Drain, at, self.released, false)
    }
    fn found(&self) -> bool {
        self.released && self.drop > 0.98 && (self.hit() - EYE.y).abs() < 8.
    }
}
impl Work<10> for Keeper {
    const COUNT: u32 = 10;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 => item(
                M::MirrorCart,
                xy(self.cart, 284.),
                true,
                free && !self.released,
            ),
            1 => item(
                M::Proof,
                if self.proof { PROOF } else { xy(296., 389.) },
                self.proof,
                free && !self.released,
            ),
            2 => tilted(
                M::Mirror,
                arm(MIRROR, 35., self.mirror),
                self.mirror,
                true,
                free,
            ),
            3 => item(
                M::Keeper,
                xy(688., 380.),
                self.found(),
                free && self.found(),
            ),
            4 => item(M::ProofSpring, PROOF, self.proof, false),
            5 => self.spoon(),
            6 => self.drain(),
            7 => item(M::Eye, MIRROR, true, false),
            8 => self.lift.hook(self.released),
            9 => self.lift.fall(self.released),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 2 | 9 => Handle::Rail,
            1 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.cart = p.x.clamp(332., 591.),
            2 => self.mirror = (p.y - MIRROR.y).atan2(p.x - MIRROR.x).clamp(-0.75, 0.38),
            9 => self.lift.haul(p.y),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.proof = false;
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 1 {
            self.proof = p.distance(PROOF) < 29.;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 8 && !self.released {
            self.lift.hang();
        }
        if id == 3 && self.found() {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.released {
            self.drop = (self.drop + dt * 1.5).min(1.);
            return;
        }
        let energy =
            crate::circles::treachery::side::daylight::bearing_flux(self.heat_flux(), self.proof);
        self.warm = (self.warm + dt * (1.5 * energy - 1.66 * self.warm)).clamp(0., 1.);
        let melting = (self.warm - 0.62).max(0.) * 1.12;
        let chilling = (0.45 - self.warm).max(0.) * 0.63;
        self.wax = (self.wax + dt * (chilling - melting)).clamp(0., 1.);
        self.released = self.proof && energy > 0.91 && self.wax < 0.19;
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => 1. - self.wax,
            1 => self.drop,
            2 => self.heat_flux(),
            3 => self.read.into(),
            4 => {
                if self.released {
                    0.
                } else {
                    self.lift.captured() - self.heat_flux()
                }
            }
            5 => self.hit(),
            7 => self.warm,
            8 => self.released.into(),
            9 => self.lift.lamp.into(),
            10 => crate::circles::treachery::side::daylight::bearing_flux(
                self.heat_flux(),
                self.proof,
            ),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 10] {
        [
            self.cart,
            self.proof.into(),
            self.mirror,
            self.warm,
            self.wax,
            self.released.into(),
            self.drop,
            self.read.into(),
            self.lift.lamp.into(),
            self.lift.height,
        ]
    }
    fn read([cart, p, mirror, warm, wax, r, drop, end, lamp, height]: [f32; 10]) -> Option<Self> {
        let s = Self {
            cart,
            proof: flag(p)?,
            mirror,
            warm,
            wax,
            released: flag(r)?,
            drop,
            read: flag(end)?,
            lift: Lift::read(lamp, height)?,
        };
        ((332.0..=591.).contains(&cart)
            && (-0.75..=0.38).contains(&mirror)
            && [warm, wax, drop].into_iter().all(unit)
            && (!s.released || s.proof && s.wax < 0.19 && s.heat_flux() > 0.91)
            && (s.released || s.drop == 0.)
            && (!s.read || s.found()))
        .then_some(s)
    }
}
