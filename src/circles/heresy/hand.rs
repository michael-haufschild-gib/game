use super::folio::*;
use super::survey::Sight;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const SCRIPT: f32 = 473.;
const FACING: f32 = 0.68;
const GUARD: f32 = 408.;

#[derive(Clone)]
pub(super) struct Hand {
    tilt: f32,
    carrier: f32,
    leaf: bool,
    read: bool,
    sight: Option<f32>,
}
impl Default for Hand {
    fn default() -> Self {
        Self {
            tilt: -0.59,
            carrier: SCRIPT,
            leaf: false,
            read: false,
            sight: None,
        }
    }
}
impl Hand {
    fn pivot(&self) -> Point {
        xy(self.carrier, 336.)
    }
    fn mortise(&self) -> Point {
        xy(self.carrier - 6., 357.)
    }
    fn glare(&self) -> f32 {
        (-((self.tilt + 0.55) / 0.24).powi(2)).exp()
    }
    fn contrast(&self) -> f32 {
        let diffuse = (self.tilt - FACING).cos().max(0.);
        diffuse * (1. - self.glare()) * (0.16 + 0.84 * f32::from(self.leaf))
    }
    fn flourish(&self) -> Point {
        let depth = 15. * self.tilt.sin();
        xy(self.carrier + depth - 22., 337. - 9. * self.tilt.cos())
    }
    fn legible(&self) -> bool {
        let f = self.flourish();
        self.contrast() > 0.79 && (f.x - (SCRIPT + 81.)).abs() < 9. && (f.y - 329.).abs() < 3.
    }
    fn sight_part(&self, id: u32) -> Option<Prop> {
        let error = (self.flourish().x - SCRIPT - 81.) * 0.006;
        Sight::Desk.part(id - 8, self.sight, error, self.read)
    }
}
impl Work<4> for Hand {
    const COUNT: u32 = 12;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 => swung(
                M::Glass,
                arm(self.pivot(), 43., self.tilt - std::f32::consts::FRAC_PI_2),
                self.tilt,
                self.contrast() > 0.65,
                free,
            ),
            1 => item(
                M::Leaf,
                if self.leaf {
                    self.mortise()
                } else {
                    xy(325., 398.)
                },
                self.leaf,
                free,
            ),
            2 => item(
                M::Carriage,
                xy(self.carrier, 391.),
                self.carrier > SCRIPT + 47.,
                free,
            ),
            3 => item(
                M::Flourish,
                xy(679., 356.),
                self.legible(),
                free && self.legible(),
            ),
            4 => item(M::Stud, self.mortise(), self.leaf, false),
            5 => item(M::Book, xy(SCRIPT, 339.), true, false),
            6 => item(M::Flourish, self.flourish(), self.contrast() > 0.6, false),
            7 => item(M::Stud, xy(SCRIPT + 81., 329.), false, false),
            8..=11 => return self.sight_part(id),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 2 | 8 => Handle::Rail,
            1 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => {
                let h = self.pivot();
                self.tilt = (p.x - h.x).atan2(h.y - p.y).clamp(-0.85, 0.9);
            }
            2 => self.carrier = p.x.clamp(GUARD, 648.),
            8 => self.sight = Some(Sight::Desk.slope(p)),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.leaf = false;
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 8 {
            Sight::Desk.finish(p);
            self.sight = None;
        }
        if id == 1 {
            self.leaf = p.distance(self.mortise()) < 26.;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 && self.legible() {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.contrast(),
            3 => self.read.into(),
            4 => self.glare(),
            5 => self.contrast(),
            7 => self.carrier - SCRIPT,
            8 => self.tilt,
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 4] {
        [self.tilt, self.carrier, self.leaf.into(), self.read.into()]
    }
    fn read([tilt, carrier, l, r]: [f32; 4]) -> Option<Self> {
        let s = Self {
            tilt,
            carrier,
            leaf: flag(l)?,
            read: flag(r)?,
            sight: None,
        };
        ((-0.85..=0.9).contains(&tilt)
            && (GUARD..=648.).contains(&carrier)
            && (!s.read || s.legible()))
        .then_some(s)
    }
}
