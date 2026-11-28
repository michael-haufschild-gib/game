//! The left raft is loose. The centre and right fissures bound a second
//! coherent floe whose buoyant restoring moment opposes the sled weight.
use super::ice::*;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const PIVOT: Point = xy(514., 367.);
const ROPE_X: f32 = 633.;
const MINI: f32 = 320.;

#[derive(Clone)]
pub(super) struct Crack {
    cork: f32,
    weight: f32,
    shoe: bool,
    tilt: f32,
    velocity: f32,
    loose: f32,
    read: bool,
}
impl Default for Crack {
    fn default() -> Self {
        Self {
            cork: 292.,
            weight: 614.,
            shoe: false,
            tilt: 0.052,
            velocity: 0.,
            loose: 0.,
            read: false,
        }
    }
}
impl Crack {
    fn on_main(x: f32) -> bool {
        (391.0..=658.).contains(&x)
    }
    fn height(&self, x: f32) -> f32 {
        if Self::on_main(x) {
            PIVOT.y + self.tilt.tan() * (x - PIVOT.x)
        } else {
            371. + self.loose
        }
    }
    fn gap(&self) -> f32 {
        (374. - self.height(ROPE_X)).max(0.)
    }
    fn seat(&self) -> Point {
        xy(ROPE_X, self.height(ROPE_X) + 9.)
    }
    fn torque(&self) -> f32 {
        let load = if Self::on_main(self.weight) {
            1.22 * (self.weight - PIVOT.x)
        } else {
            0.
        };
        let lift = if Self::on_main(self.cork) {
            0.68 * (self.cork - PIVOT.x)
        } else {
            0.
        };
        ((load - lift) / 690.).clamp(-0.24, 0.21)
    }
    fn clear(&self) -> bool {
        self.shoe && self.gap() > 17.
    }
}
impl Work<7> for Crack {
    const COUNT: u32 = 8;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 => item(
                M::Cork,
                xy(self.cork, self.height(self.cork) + 16.),
                Self::on_main(self.cork),
                free,
            ),
            1 => item(
                M::Weight,
                xy(self.weight, self.height(self.weight) - 12.),
                Self::on_main(self.weight),
                free,
            ),
            2 => item(
                M::Shoe,
                if self.shoe {
                    self.seat()
                } else {
                    xy(690., 402.)
                },
                self.shoe,
                free,
            ),
            3 => item(M::Rope, xy(663., 368.), self.clear(), free && self.clear()),
            4 => tilted(M::Floe, PIVOT, self.tilt, true, false),
            5 => item(M::Floe, xy(MINI, 371. + self.loose), false, false),
            6 => item(M::Eye, self.seat(), self.shoe, false),
            7 => item(M::Eye, xy(ROPE_X, 374.), self.gap() > 17., false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 => Handle::Rail,
            2 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.cork = p.x.clamp(271., 681.),
            1 => self.weight = p.x.clamp(279., 696.),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 2 {
            self.shoe = false;
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 2 {
            self.shoe = self.gap() > 18. && p.distance(self.seat()) < 25.;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 && self.clear() {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.read {
            return;
        }
        let stop = if self.shoe { -0.105 } else { 0.21 };
        self.velocity += dt * (18. * (self.torque() - self.tilt) - 6.1 * self.velocity);
        let next = self.tilt + dt * self.velocity;
        self.tilt = next.clamp(-0.265, stop);
        if next != self.tilt {
            self.velocity = 0.;
        }
        let loose = 8. * f32::from(self.weight < 374.) - 6. * f32::from(self.cork < 374.);
        self.loose += (loose - self.loose) * (1. - (-dt * 4.).exp());
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => (self.gap() / 29.).min(1.),
            2 => self.tilt,
            3 => self.read.into(),
            4 => self.gap(),
            5 => self.loose,
            7 => self.torque(),
            8 => self.velocity,
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.cork,
            self.weight,
            self.shoe.into(),
            self.tilt,
            self.velocity,
            self.loose,
            self.read.into(),
        ]
    }
    fn read([cork, weight, sh, tilt, velocity, loose, r]: [f32; 7]) -> Option<Self> {
        let s = Self {
            cork,
            weight,
            shoe: flag(sh)?,
            tilt,
            velocity,
            loose,
            read: flag(r)?,
        };
        ((271.0..=681.).contains(&cork)
            && (279.0..=696.).contains(&weight)
            && (-0.265..=0.21).contains(&tilt)
            && (-2.0..=2.).contains(&velocity)
            && (-6.0..=8.).contains(&loose)
            && (!s.read || s.clear()))
        .then_some(s)
    }
}
