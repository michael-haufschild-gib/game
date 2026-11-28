mod readers;
use super::material::{Material, bit, item, rail, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const MOUTHS: [Point; 2] = [xy(464.0, 246.0), xy(441.0, 339.0)];
const AXLES: [Point; 2] = [xy(544.0, 345.0), xy(584.0, 345.0)];
const DRUM: Point = xy(552.0, 306.0);

#[derive(Clone)]
pub(super) struct Drum {
    blocked: u8,
    mounted: bool,
    index: f32,
    forward: bool,
    portion: f32,
    turning: bool,
    released: bool,
}

impl Default for Drum {
    fn default() -> Self {
        Self {
            blocked: 0,
            mounted: false,
            index: 0.15,
            forward: false,
            portion: 0.0,
            turning: false,
            released: false,
        }
    }
}

impl Work<7> for Drum {
    const COUNT: u32 = 10;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.turning && !self.released;
        let baffle = self
            .blocked
            .checked_sub(1)
            .map_or(xy(305.0, 394.0), |n| MOUTHS[usize::from(n)]);
        let prop = match id {
            0 => item(Material::Baffle, baffle, self.blocked > 0, free),
            1 => item(
                Material::Ribbon,
                if self.mounted { DRUM } else { xy(372.0, 390.0) },
                self.mounted,
                free,
            ),
            2 => item(
                Material::Score,
                xy(600.0 + 98.0 * self.index, 348.0),
                self.registered(),
                free && self.mounted,
            ),
            3 => item(
                Material::SheetLine,
                AXLES[usize::from(self.forward)],
                self.forward,
                free,
            ),
            4 => item(
                Material::Drum,
                xy(547.0, 273.0),
                self.turning,
                free && self.mounted,
            ),
            5 => item(
                Material::Gauze,
                xy(680.0, 259.0),
                self.evidence(),
                free && self.evidence(),
            ),
            6 | 7 => item(Material::Horn, MOUTHS[(id - 6) as usize], false, false),
            8 | 9 => item(Material::Cleat, AXLES[(id - 8) as usize], false, false),
            _ => return None,
        };
        Some(prop)
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 | 3 => Handle::Loose,
            2 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        // A hand resting on the register has not displaced either paper.
        if id == 2 {
            return;
        }
        if id == 0 {
            self.blocked = 0;
        }
        if id == 1 {
            self.mounted = false;
        }
        self.portion = 0.0;
    }
    fn move_to(&mut self, id: u32, at: Point) {
        let x = at.x.clamp(600.0, 698.0);
        if id == 2 && (x - (600.0 + 98.0 * self.index)).abs() > f32::EPSILON {
            self.portion = 0.0;
            self.index = rail(x, 600.0, 698.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        match id {
            0 => self.blocked = nearest(at, &MOUTHS, 28.0).map_or(0, |i| i as u8 + 1),
            1 => self.mounted = at.distance(DRUM) < 33.0,
            3 => self.forward = nearest(at, &AXLES, 27.0) == Some(1),
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 {
            self.turning = true;
            self.portion = 0.0;
        }
        if id == 5 {
            self.released = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.turning {
            self.portion = (self.portion + dt * 0.54).min(1.0);
            if self.portion == 1.0 {
                self.turning = false;
            }
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.portion,
            3 => f32::from(self.released),
            4 => self.point(3).0,
            5 => self.point(0).0,
            7 => self.offset(),
            8 => f32::from(self.forward),
            9 => f32::from(self.blocked),
            10..=14 => self.cue(field - 10),
            15..=19 => self.point(field - 15).1,
            20 => self.point(1).0,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            f32::from(self.blocked),
            f32::from(self.mounted),
            self.index,
            f32::from(self.forward),
            self.portion,
            f32::from(self.turning),
            f32::from(self.released),
        ]
    }
    fn read([blocked, mounted, index, forward, portion, turning, done]: [f32; 7]) -> Option<Self> {
        let out = Self {
            blocked: slot(blocked, 2)?,
            mounted: bit(mounted)?,
            index,
            forward: bit(forward)?,
            portion,
            turning: bit(turning)?,
            released: bit(done)?,
        };
        let advancing = !out.turning || (out.mounted && portion < 1.0);
        (unit(index) && unit(portion) && advancing && (!out.released || out.accepted_checkpoint()))
            .then_some(out)
    }
}
