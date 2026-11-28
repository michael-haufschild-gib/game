//! The spoon's real inverted image has a conjugate distance set by its
//! polished bowl. A second flat mirror sends that image to the witness.
use super::ice::*;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const DISH: Point = xy(480., 353.);
const MIRROR: Point = xy(609., 288.);
const WITNESS: Point = xy(695., 328.);
const FOCAL: f32 = 61.;
const BRAKE: Point = xy(669., 345.);

#[derive(Clone)]
pub(super) struct Spoon {
    feet: [f32; 2],
    lamp: f32,
    mirror: f32,
    theta: f32,
    speed: f32,
    parked: bool,
    read: bool,
}
impl Default for Spoon {
    fn default() -> Self {
        Self {
            feet: [11., -9.],
            lamp: 362.,
            mirror: 0.37,
            theta: 0.31,
            speed: 0.,
            parked: false,
            read: false,
        }
    }
}
impl Spoon {
    fn level(&self) -> f32 {
        ((self.feet[1] - self.feet[0]) / 88.).atan()
    }
    fn image(&self) -> f32 {
        let object = 174. + 18. * self.theta.cos();
        let image = FOCAL * object / (object - FOCAL);
        let mag = -image / object;
        (self.lamp - DISH.x) * mag + image * (2. * self.level()).tan()
    }
    fn received(&self) -> f32 {
        let incoming = (MIRROR.y - DISH.y).atan2(MIRROR.x - DISH.x) + 2. * self.level();
        MIRROR.y + (WITNESS.x - MIRROR.x) * (2. * self.mirror - incoming).tan()
    }
    fn still(&self) -> bool {
        self.parked
            && self.level().abs() < 0.035
            && self.image().abs() < 4.2
            && (self.received() - WITNESS.y).abs() < 7.
    }
}
impl Work<8> for Spoon {
    const COUNT: u32 = 9;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 | 1 => {
                let n = id as usize;
                item(
                    M::Foot,
                    xy(436. + 88. * n as f32, 386. + self.feet[n]),
                    false,
                    free,
                )
            }
            2 => item(M::Lamp, xy(self.lamp, 255.), true, free),
            3 => tilted(
                M::Mirror,
                arm(MIRROR, 34., self.mirror),
                self.mirror,
                true,
                free,
            ),
            4 => item(
                M::BellBrake,
                xy(BRAKE.x, BRAKE.y + 30. * f32::from(self.parked)),
                self.parked,
                free,
            ),
            5 => item(M::Spoon, WITNESS, self.still(), self.still() && free),
            6 => tilted(M::Bowl, DISH, self.level(), true, false),
            7 => tilted(
                M::Pendulum,
                xy(328. + 90. * self.theta.sin(), 292. + 90. * self.theta.cos()),
                self.theta,
                self.parked,
                false,
            ),
            8 => item(M::Eye, MIRROR, false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        if id < 5 { Handle::Rail } else { Handle::Touch }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 | 1 => self.feet[id as usize] = (p.y - 386.).clamp(-15., 16.),
            2 => self.lamp = p.x.clamp(302., 568.),
            3 => self.mirror = (p.y - MIRROR.y).atan2(p.x - MIRROR.x).clamp(-0.36, 0.43),
            4 => self.parked = p.y > BRAKE.y + 14.,
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 5 && self.still() {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.parked || self.read {
            return;
        }
        self.speed += dt * (-3.32 * self.theta.sin() - 0.035 * self.speed);
        self.theta += dt * self.speed;
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => 1. - (self.image().abs() / 85.).min(1.),
            2 => self.level(),
            3 => self.read.into(),
            4 => self.image(),
            5 => self.received(),
            7 => self.theta,
            8 => self.parked.into(),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            self.feet[0],
            self.feet[1],
            self.lamp,
            self.mirror,
            self.theta,
            self.speed,
            self.parked.into(),
            self.read.into(),
        ]
    }
    fn read([a, b, lamp, mirror, theta, speed, p, r]: [f32; 8]) -> Option<Self> {
        let s = Self {
            feet: [a, b],
            lamp,
            mirror,
            theta,
            speed,
            parked: flag(p)?,
            read: flag(r)?,
        };
        (s.feet.iter().all(|v| (-15.0..=16.).contains(v))
            && (302.0..=568.).contains(&lamp)
            && (-0.36..=0.43).contains(&mirror)
            && (-0.35..=0.35).contains(&theta)
            && (-0.65..=0.65).contains(&speed)
            && (!s.read || s.still()))
        .then_some(s)
    }
}
