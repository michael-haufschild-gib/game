use super::stock::{Stock::*, flag, p};
use crate::{
    core::checkpoint::slot,
    core::machine::{Handle, Work},
    core::props::{Point, Prop},
};
const PINS: Point = p(587., 343.);
#[derive(Clone)]
pub(super) struct Repair {
    x: f32,
    start: f32,
    proofs: u8,
    pins: u8,
    blade: Point,
    slug: bool,
    out: bool,
}
impl Default for Repair {
    fn default() -> Self {
        Self {
            x: 357.,
            start: 357.,
            proofs: 0,
            pins: 0,
            blade: p(518., 387.),
            slug: false,
            out: false,
        }
    }
}
impl Repair {
    fn ink(&mut self) {
        if self.start < 438. && self.x > 549. {
            self.proofs |= 1;
        }
        if self.start > 549. && self.x < 438. {
            self.proofs |= 2;
        }
    }
    fn stroke(&mut self, at: Point) {
        self.blade = p(at.x.clamp(509., 615.), at.y.clamp(333., 394.));
        self.slug = self.pins == 3 && (self.blade.y - 349.).abs() < 8. && self.blade.x > 574.;
    }
}
impl Work<7> for Repair {
    const COUNT: u32 = 8;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.out;
        Some(match id {
            0 => Roller.at(p(self.x, 364.), false, free),
            1 | 2 => {
                let n = id - 1;
                let fixed = self.pins & (1 << n) != 0;
                let onrack = p(398. + 70. * n as f32, 404.);
                let mut obj = Impression.at(
                    if fixed {
                        p(PINS.x + (n as f32 - 0.5) * 5., PINS.y)
                    } else {
                        onrack
                    },
                    fixed,
                    free && self.proofs & (1 << n) != 0,
                );
                obj.visible = self.proofs & (1 << n) != 0;
                obj
            }
            3 => Feeler.at(self.blade, self.slug, free),
            4 => Slug.at(p(610., 357.), self.slug, free && self.slug),
            5 => RegisterPin.at(PINS, false, false),
            6 | 7 => Glass.at(p(453. + 58. * (id - 6) as f32, 350.), false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 3 => Handle::Rail,
            1 | 2 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.start = self.x;
        }
        if (1..=2).contains(&id) {
            self.pins &= !(1 << (id - 1));
            self.slug = false;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.x = at.x.clamp(350., 573.);
            self.ink();
        }
        if id == 3 {
            self.stroke(at);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if (1..=2).contains(&id) && at.distance(PINS) < 27. {
            self.pins |= 1 << (id - 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 {
            self.out = true;
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.pins.count_ones() as f32 * 0.5,
            3 => f32::from(self.out),
            4 => self.blade.x,
            5 => self.blade.y,
            7 => f32::from(self.proofs),
            8 => f32::from(self.pins),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.x,
            f32::from(self.proofs),
            f32::from(self.pins),
            self.blade.x,
            self.blade.y,
            f32::from(self.slug),
            f32::from(self.out),
        ]
    }
    fn read([x, proof, pins, bx, by, slug, end]: [f32; 7]) -> Option<Self> {
        let out = Self {
            x,
            start: x,
            proofs: slot(proof, 3)?,
            pins: slot(pins, 3)?,
            blade: p(bx, by),
            slug: flag(slug)?,
            out: flag(end)?,
        };
        ((350.0..=573.).contains(&x)
            && (509.0..=615.).contains(&bx)
            && (333.0..=394.).contains(&by)
            && out.pins & !out.proofs == 0
            && (!out.slug || out.pins == 3)
            && (!out.out || out.slug))
            .then_some(out)
    }
}
