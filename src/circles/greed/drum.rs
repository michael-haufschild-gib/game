use super::metal::{Metal, flag, frac, near, prop, xy};
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

#[derive(Clone)]
pub(super) struct Drum {
    small: bool,
    outer: bool,
    tail: bool,
    turn: f32,
    read: bool,
}

impl Default for Drum {
    fn default() -> Self {
        Self {
            small: false,
            outer: false,
            tail: false,
            turn: 0.0,
            read: false,
        }
    }
}

impl Drum {
    fn lift(&self) -> f32 {
        self.turn * if self.small { 82.0 } else { 146.0 }
    }
    fn unroll(&self) -> f32 {
        self.turn * if self.outer { 138.0 } else { 78.0 }
    }
    fn cage(&self) -> Point {
        xy(660.0, 405.0 - self.lift())
    }
    fn aligned(&self) -> bool {
        (self.cage().y - 346.0).abs() < 6.0 && (self.unroll() - 100.0).abs() < 8.0 && self.tail
    }
    fn rope(&self, id: u32) -> Point {
        match id {
            0 => xy(if self.small { 469.0 } else { 489.0 }, 333.0),
            1 => xy(if self.outer { 503.0 } else { 477.0 }, 354.0),
            _ => {
                if self.tail {
                    xy(523.0, 389.0)
                } else {
                    xy(425.0, 364.0)
                }
            }
        }
    }
}

impl Work<5> for Drum {
    const COUNT: u32 = 7;
    fn item(&self, id: u32) -> Option<Prop> {
        let usable = !self.read;
        Some(match id {
            0 => prop(Metal::SmallRope, self.rope(id), 0.0, self.small, usable),
            1 => prop(Metal::TicketRope, self.rope(id), 0.0, self.outer, usable),
            2 => prop(Metal::Tail, self.rope(id), 0.0, self.tail, usable),
            3 => prop(
                Metal::Crank,
                xy(304.0 + 100.0 * self.turn, 371.0),
                self.turn * 5.5,
                self.aligned(),
                usable,
            ),
            4 => prop(Metal::Cage, self.cage(), 0.0, self.aligned(), false),
            5 => prop(
                Metal::Receipt,
                xy(655.0, self.cage().y + 3.0),
                0.0,
                self.read,
                self.aligned() && usable,
            ),
            6 => prop(
                Metal::Counterweight,
                xy(703., 398. - 82. * self.turn),
                0.,
                self.tail,
                self.outer && self.small && self.tail,
            ),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 => Handle::Loose,
            3 | 6 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        match id {
            0 => self.small = near(at, 467.0, 332.0, 15.0),
            1 => self.outer = near(at, 506.0, 354.0, 18.0),
            2 => self.tail = near(at, 522.0, 390.0, 24.0),
            _ => {}
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 6 {
            self.turn = frac(398. - at.y, 0., 82.);
            return;
        }
        if id != 3 {
            return;
        }
        let stop = if self.tail { 1.0 } else { 0.47 };
        self.turn = frac(at.x, 304.0, 404.0).min(stop);
    }
    fn touch(&mut self, id: u32) {
        if id == 5 && self.aligned() {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.unroll() / 138.0,
            2 => self.turn,
            3 => f32::from(self.read),
            4 => self.lift(),
            5 => self.unroll(),
            7 => f32::from(self.tail),
            8 => f32::from(self.small),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 5] {
        [
            f32::from(self.small),
            f32::from(self.outer),
            f32::from(self.tail),
            self.turn,
            f32::from(self.read),
        ]
    }
    fn read([s, o, t, turn, r]: [f32; 5]) -> Option<Self> {
        let m = Self {
            small: flag(s)?,
            outer: flag(o)?,
            tail: flag(t)?,
            turn,
            read: flag(r)?,
        };
        (unit(turn) && (!m.read || (m.small && m.outer && m.tail))).then_some(m)
    }
}
