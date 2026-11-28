use super::metal::{Metal, flag, frac, prop, xy};
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

#[derive(Clone, Default)]
pub(super) struct Casting {
    brass_in: bool,
    iron_in: bool,
    heel: f32,
    brass_depth: f32,
    iron_depth: f32,
    paper: f32,
    open: bool,
    read: bool,
}

impl Casting {
    fn waterline(&self, brass: bool) -> f32 {
        let displacement = if brass {
            self.brass_depth * 13.0
        } else {
            self.iron_depth * 7.0
        };
        353.0 - displacement
    }
    fn lip(&self) -> f32 {
        (self.heel - 0.38) * 0.77
    }
    fn brass(&self) -> Point {
        if self.brass_in {
            xy(438.0, self.waterline(true) + self.brass_depth * 5.0)
        } else {
            xy(298.0, 399.0)
        }
    }
    fn iron(&self) -> Point {
        if self.iron_in {
            xy(575.0, self.waterline(false) + 53.0 * self.iron_depth)
        } else {
            xy(690.0, 401.0)
        }
    }
    fn vessel(&self, brass: bool) -> Prop {
        let x = if brass { 438.0 } else { 575.0 };
        let occupied = if brass { self.brass_in } else { self.iron_in };
        prop(
            Metal::Vessel,
            xy(x, self.waterline(brass)),
            0.0,
            occupied,
            false,
        )
    }
}

impl Work<8> for Casting {
    const COUNT: u32 = 7;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 => prop(
                Metal::Casting,
                self.brass(),
                self.lip() * f32::from(self.brass_in),
                self.open,
                free,
            ),
            1 => prop(Metal::Iron, self.iron(), 0.0, self.iron_in, free),
            2 => prop(
                Metal::Rack,
                xy(495.0 + 76.0 * self.heel, 381.0),
                self.lip(),
                self.open,
                free,
            ),
            3 => prop(
                Metal::Receipt,
                xy(438.0 + 66.0 * self.paper, 351.0 - 21.0 * self.paper),
                -0.08,
                self.read,
                self.paper >= 0.97 && free,
            ),
            4 | 5 => self.vessel(id == 4),
            6 => prop(
                Metal::Beam,
                xy(506.0, 408.0),
                self.lip() * 0.18,
                false,
                false,
            ),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 => Handle::Loose,
            2 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        match id {
            0 => self.brass_in = false,
            1 => self.iron_in = false,
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        match id {
            0 => self.brass_in = (at.x - 438.0).abs() < 49.0 && at.y > 306.0,
            1 => self.iron_in = (at.x - 575.0).abs() < 49.0 && at.y > 306.0,
            _ => {}
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 2 {
            self.heel = frac(at.x, 495.0, 571.0);
        }
    }
    fn advance(&mut self, dt: f32) {
        self.brass_depth +=
            (f32::from(self.brass_in) * 0.61 - self.brass_depth) * (dt * 3.4).min(1.0);
        self.iron_depth += (f32::from(self.iron_in) - self.iron_depth) * (dt * 2.5).min(1.0);
        if self.brass_depth > 0.52 && self.iron_depth > 0.80 && self.lip() > 0.33 {
            self.open = true;
        }
        if self.open {
            self.paper = (self.paper + dt * (self.lip() + 0.20).max(0.0)).min(1.0);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 && self.paper >= 0.97 {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.paper,
            1 => self.brass_depth,
            2 => self.iron_depth,
            3 => f32::from(self.read),
            4 => self.lip(),
            5 => self.heel,
            7 => f32::from(self.open),
            8 => self.paper,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            f32::from(self.brass_in),
            f32::from(self.iron_in),
            self.heel,
            self.brass_depth,
            self.iron_depth,
            self.paper,
            f32::from(self.open),
            f32::from(self.read),
        ]
    }
    fn read([b, i, heel, brass_depth, iron_depth, paper, o, r]: [f32; 8]) -> Option<Self> {
        let open = flag(o)?;
        let read = flag(r)?;
        (unit(heel)
            && unit(brass_depth)
            && unit(iron_depth)
            && unit(paper)
            && (open || paper == 0.0)
            && (!read || paper >= 0.97))
            .then_some(Self {
                brass_in: flag(b)?,
                iron_in: flag(i)?,
                heel,
                brass_depth,
                iron_depth,
                paper,
                open,
                read,
            })
    }
}
