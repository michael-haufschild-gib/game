use super::metal::{Metal, flag, frac, near, prop, xy};
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

#[derive(Clone)]
pub(super) struct Lever {
    shoe: bool,
    pivot: f32,
    counter: f32,
    lift: f32,
    speed: f32,
    read: bool,
}

impl Default for Lever {
    fn default() -> Self {
        Self {
            shoe: false,
            pivot: 0.18,
            counter: 0.26,
            lift: 0.0,
            speed: 0.0,
            read: false,
        }
    }
}

impl Lever {
    fn pivot_x(&self) -> f32 {
        499.0 + 117.0 * self.pivot
    }
    fn lead_x(&self) -> f32 {
        444.0 - 144.0 * self.counter
    }
    fn moment(&self) -> f32 {
        (self.pivot_x() - self.lead_x()) * 2.8 - (678.0 - self.pivot_x()) * 10.0
    }
    fn exposed(&self) -> bool {
        self.shoe && self.lift > 0.76
    }
}

impl Work<5> for Lever {
    const COUNT: u32 = 6;
    fn item(&self, id: u32) -> Option<Prop> {
        let face = xy(679.0, 367.0 - self.lift * 48.0);
        let usable = !self.read;
        let shoe = if self.shoe {
            xy(652.0, 405.0)
        } else {
            xy(331.0, 403.0)
        };
        Some(match id {
            0 => prop(Metal::Shoe, shoe, 0.0, self.shoe, usable),
            1 => prop(
                Metal::Fulcrum,
                xy(self.pivot_x(), 397.0),
                0.0,
                self.shoe,
                usable,
            ),
            2 => prop(
                Metal::Counterpoise,
                xy(self.lead_x(), 380.0 + self.lift * 24.0),
                0.0,
                self.moment() > 0.0,
                usable,
            ),
            3 => prop(Metal::Cabinet, face, 0.0, self.exposed(), false),
            4 => prop(
                Metal::Receipt,
                xy(face.x, face.y + 27.0),
                0.0,
                self.read,
                self.exposed() && usable,
            ),
            5 => prop(
                Metal::Beam,
                xy(self.pivot_x(), 385.0),
                -self.lift * 0.22,
                false,
                false,
            ),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Loose,
            1 | 2 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 1 && self.shoe {
            self.pivot = frac(at.x, 499.0, 616.0);
        }
        if id == 2 {
            self.counter = frac(444.0 - at.x, 0.0, 144.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.shoe = near(at, 652.0, 405.0, 38.0);
        }
    }
    fn advance(&mut self, dt: f32) {
        let force = self.moment() / 285.0;
        self.speed += (force * 5.0 - 4.0 * self.speed) * dt;
        let floor = if self.shoe { 0.09 } else { 0.0 };
        let next = self.lift + self.speed * dt;
        self.lift = next.clamp(floor, 1.0);
        if next != self.lift {
            self.speed = 0.0;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 && self.exposed() {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 | 2 => self.lift,
            3 => f32::from(self.read),
            4 => self.moment(),
            5 => self.pivot_x(),
            8 => f32::from(self.shoe),
            // Static reaction at the carter's shoulder until the timber shoe
            // takes his end of the cabinet. Moments use the pan's own lever arm.
            9 if !self.shoe && self.lift < 0.001 => {
                (-self.moment() / (678.0 - self.pivot_x()) / 10.0).clamp(0.0, 1.0)
            }
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 5] {
        [
            f32::from(self.shoe),
            self.pivot,
            self.counter,
            self.lift,
            f32::from(self.read),
        ]
    }
    fn read([s, pivot, counter, lift, r]: [f32; 5]) -> Option<Self> {
        let result = Self {
            shoe: flag(s)?,
            pivot,
            counter,
            lift,
            speed: 0.0,
            read: flag(r)?,
        };
        (unit(pivot) && unit(counter) && unit(lift) && (!result.read || result.exposed()))
            .then_some(result)
    }
}
