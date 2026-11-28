use super::metal::{Metal, flag, frac, near, prop, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

#[derive(Clone)]
pub(super) struct Gouges {
    sling: u8,
    slim: bool,
    lamp: f32,
    roll: f32,
    witnessed: bool,
    read: bool,
}

impl Default for Gouges {
    fn default() -> Self {
        Self {
            sling: 0,
            slim: false,
            lamp: 0.8,
            roll: 0.0,
            witnessed: false,
            read: false,
        }
    }
}

impl Gouges {
    fn iron(&self, genuine: bool) -> Point {
        let id = if genuine { 2 } else { 1 };
        let height = if self.sling == id { 52.0 } else { 0.0 };
        let x = if genuine {
            555.0 + 91.0 * self.roll
        } else {
            376.0
        };
        xy(x, 396.0 - height)
    }
    fn incidence(&self) -> f32 {
        let light = 310.0 + 310.0 * self.lamp;
        let iron = self.iron(true);
        (61.0 / (iron.x - light).abs().max(1.0)).atan()
    }
    fn legible(&self) -> bool {
        self.sling == 2 && self.slim && self.incidence() < 0.46 && self.lamp < 0.46
    }
}

impl Work<6> for Gouges {
    const COUNT: u32 = 7;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        let sling = match self.sling {
            1 => xy(376.0, 329.0),
            2 => xy(555.0, 329.0),
            _ => xy(292.0, 371.0),
        };
        let shackle = if self.slim {
            xy(504.0, 310.0)
        } else {
            xy(428.0, 401.0)
        };
        Some(match id {
            0 => prop(Metal::Sling, sling, 0.0, self.sling != 0, free),
            1 => prop(Metal::Shackle, shackle, 0.0, self.slim, free),
            2 => prop(
                Metal::Lamp,
                xy(310.0 + 310.0 * self.lamp, 403.0),
                0.0,
                self.legible(),
                free,
            ),
            3 => prop(Metal::Iron, self.iron(false), 0.0, self.sling == 1, false),
            4 => prop(
                Metal::Iron,
                self.iron(true),
                0.0,
                self.witnessed,
                free && self.witnessed,
            ),
            5 => prop(
                Metal::Trolley,
                xy(644.0, 409.0),
                0.0,
                self.roll > 0.94,
                false,
            ),
            6 => prop(
                Metal::Proof,
                xy(645.0, 385.0),
                0.0,
                self.read,
                self.roll > 0.94 && free,
            ),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 => Handle::Loose,
            2 | 4 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.sling = if near(at, 376.0, 356.0, 52.0) {
                1
            } else if near(at, 555.0, 356.0, 52.0) {
                2
            } else {
                0
            };
        }
        if id == 1 {
            self.slim = near(at, 504.0, 310.0, 40.0);
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 2 {
            self.lamp = frac(at.x, 310.0, 620.0);
        }
        if id == 4 && self.witnessed && self.sling == 2 {
            self.roll = frac(at.x, 555.0, 646.0);
        }
    }
    fn advance(&mut self, _dt: f32) {
        self.witnessed |= self.legible();
    }
    fn touch(&mut self, id: u32) {
        if id == 6 && self.roll > 0.94 && self.witnessed {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => f32::from(self.witnessed) * 0.5 + self.roll * 0.5,
            2 => self.roll,
            3 => f32::from(self.read),
            4 => self.incidence(),
            5 => f32::from(self.sling),
            7 => f32::from(self.slim),
            8 => f32::from(self.witnessed),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 6] {
        [
            f32::from(self.sling),
            f32::from(self.slim),
            self.lamp,
            self.roll,
            f32::from(self.witnessed),
            f32::from(self.read),
        ]
    }
    fn read([s, b, lamp, roll, w, r]: [f32; 6]) -> Option<Self> {
        let m = Self {
            sling: slot(s, 2)?,
            slim: flag(b)?,
            lamp,
            roll,
            witnessed: flag(w)?,
            read: flag(r)?,
        };
        (unit(lamp) && unit(roll) && (m.witnessed || roll == 0.0) && (!m.read || roll > 0.94))
            .then_some(m)
    }
}
