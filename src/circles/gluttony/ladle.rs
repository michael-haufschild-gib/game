use super::kitchen::{Kitchen, scalar};
use crate::core::checkpoint::{slot, unit};
use crate::core::props::{Point, Prop};
use crate::core::rig::{Grip, nearest};

const PINS: [Point; 3] = [
    Point::new(495.0, 340.0),
    Point::new(529.0, 340.0),
    Point::new(561.0, 340.0),
];
const CUP_X: f32 = 428.0;
const BOWL_X: f32 = 649.0;

pub(super) struct Ladle {
    hung: bool,
    spout: f32,
    pin: u8,
    cup: f32,
    q: f32,
    velocity: f32,
    full_ladle: bool,
    delivered: f32,
    served: bool,
    carrying: f32,
}

impl Default for Ladle {
    fn default() -> Self {
        Self {
            hung: false,
            spout: 359.0,
            pin: 1,
            cup: 0.0,
            q: 0.0,
            velocity: 0.0,
            full_ladle: true,
            delivered: 0.0,
            served: false,
            carrying: 0.,
        }
    }
}

impl Ladle {
    fn cup_eye(&self) -> Point {
        Point::new(CUP_X, 264.0 + 82.0 * self.q)
    }
    fn bowl(&self) -> Point {
        Point::new(BOWL_X, 393.0 - 82.0 * self.q)
    }
    fn spout(&self, g: &Grip) -> f32 {
        g.at(1).map_or(self.spout, |p| p.x.clamp(334.0, 500.0))
    }
    fn feed(&self, g: &Grip) -> f32 {
        if !self.hung || g.at(0).is_some() {
            return 0.0;
        }
        let alignment = (1.0 - (self.spout(g) - CUP_X).abs() / 24.0).max(0.0);
        alignment * (1.0 - self.q * 2.6).max(0.0)
    }
    fn angle(&self) -> f32 {
        (1.0 - self.q) * 0.73 + (2.0 - f32::from(self.pin)) * 0.23
    }
    fn serving_dish(&self) -> Point {
        let lift = ((self.carrying - 0.08) / 0.20).clamp(0., 1.);
        let walk = ((self.carrying - 0.28) / 0.50).clamp(0., 1.);
        let lower = ((self.carrying - 0.78) / 0.22).clamp(0., 1.);
        Point::new(698. + 13. * lift + 62. * walk, 319. - 10. * lift + 10. * lower)
    }
    fn move_beam(&mut self, dt: f32, attached: bool) {
        let pivot = PINS[usize::from(self.pin)].x;
        let counter = if attached {
            0.18 + self.cup * 0.96
        } else {
            0.0
        };
        let load = if self.full_ladle { 1.22 } else { 0.65 };
        let torque = counter * (pivot - CUP_X) - load * (BOWL_X - pivot);
        self.velocity += dt * (torque * 0.11 - 1.65 * self.velocity);
        let next = self.q + dt * self.velocity;
        self.q = next.clamp(0.0, 1.0);
        if next != self.q {
            self.velocity = 0.0;
        }
    }
}

impl Kitchen for Ladle {
    const PROPS: u32 = 10;
    const HANDLES: u32 = 3;
    const FIELDS: usize = 10;

    fn item(&self, id: u32, g: &Grip) -> Option<Prop> {
        let edit = !self.served;
        let p = match id {
            0 => {
                let point = if self.hung {
                    self.cup_eye()
                } else {
                    Point::new(298.0, 392.0)
                };
                return Some(g.show(id, Prop::material(210, point, self.hung, edit)));
            }
            1 => Prop::material(
                212,
                Point::new(self.spout(g), 225.0),
                self.feed(g) > 0.0,
                edit,
            ),
            2 => {
                return Some(g.show(
                    id,
                    Prop::material(213, PINS[usize::from(self.pin)], false, edit),
                ));
            }
            3 => {
                let mut ladle = Prop::material(211, self.bowl(), self.full_ladle, false);
                ladle.angle = self.angle();
                ladle
            }
            4 => Prop::material(
                214,
                self.serving_dish(),
                self.delivered >= 0.8,
                edit && self.delivered >= 0.8,
            ),
            5 => Prop::material(17, self.cup_eye(), self.hung, false),
            6..=8 => Prop::material(17, PINS[id as usize - 6], false, false),
            9 => Prop::material(202, Point::new(653.0, 402.0), true, false),
            _ => return None,
        };
        Some(p)
    }

    fn drop_at(&mut self, id: u32, at: Point) {
        match id {
            0 => self.hung = at.distance(self.cup_eye()) <= 31.0,
            1 => self.spout = at.x.clamp(334.0, 500.0),
            2 => {
                if let Some(pin) = nearest(at, &PINS, 24.0) {
                    self.pin = pin as u8;
                }
            }
            _ => {}
        }
    }

    fn touch(&mut self, id: i32) {
        if id == 4 && self.delivered >= 0.8 {
            self.served = true;
        }
    }

    fn tick(&mut self, dt: f32, g: &Grip) {
        if self.served {
            self.carrying = (self.carrying + dt * 0.20).min(1.);
            return;
        }
        let tipped = self.q > 0.86;
        let drain = if tipped || !self.hung { 1.32 } else { 0.025 };
        self.cup =
            (self.cup + dt * (1.35 * self.feed(g) - drain * self.cup.sqrt())).clamp(0.0, 1.0);
        self.move_beam(dt, self.hung && g.at(0).is_none());
        if self.full_ladle && self.q > 0.92 {
            self.delivered = crate::circles::gluttony::side::hungry::pour(self.delivered, self.angle().abs() < 0.13);
            self.full_ladle = false;
        }
        if self.q < 0.08 {
            self.full_ladle = true;
        }
    }

    fn meter(&self, i: u32, g: &Grip) -> f32 {
        match i {
            0 => self.delivered,
            1 => self.cup,
            2 => self.q,
            3 => f32::from(self.served),
            4 => self.angle(),
            5 => self.carrying,
            6 => self.feed(g),
            7 => self.velocity,
            8 => f32::from(self.full_ladle),
            _ => 0.0,
        }
    }

    fn saved(&self, i: usize) -> f32 {
        scalar(
            &[
                f32::from(self.hung),
                self.spout,
                self.pin.into(),
                self.cup,
                self.q,
                self.velocity,
                f32::from(self.full_ladle),
                self.delivered,
                f32::from(self.served),
                self.carrying,
            ],
            i,
        )
    }

    fn restore(d: &[f32]) -> Option<Self> {
        let &[hung, spout, pin, cup, q, velocity, full, delivered, served] = d.get(..9)? else {
            return None;
        };
        let carrying = match d.len() { 9 => served, 10 => d[9], _ => return None };
        if !unit(carrying) || (served == 0. && carrying != 0.) { return None; }
        if ![hung, full, served].into_iter().all(crate::core::checkpoint::bit)
            || ![cup, q, delivered].into_iter().all(unit)
        {
            return None;
        }
        if !(334.0..=500.0).contains(&spout)
            || !(-32.0..=32.0).contains(&velocity)
            || (served == 1.0 && delivered < 0.8)
        {
            return None;
        }
        Some(Self {
            hung: hung == 1.0,
            spout,
            pin: slot(pin, 2)?,
            cup,
            q,
            velocity,
            full_ladle: full == 1.0,
            delivered,
            served: served == 1.0,
            carrying,
        })
    }
}
