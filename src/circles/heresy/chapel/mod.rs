mod ducts;
mod exhibit;
mod field;
mod optics;
mod perforation;
mod record;
use super::folio::*;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use ducts::Ducts;
pub use exhibit::{chapel_air, chapel_crosswind};
use field::{Air, CELLS};
use optics::Reading;
pub(crate) use record::migrate;
use std::borrow::Cow;

const LAMP: Point = xy(331., 319.);
const RIM: Point = xy(655., 295.);
pub(super) const FIELDS: usize = 7 + CELLS;
#[derive(Clone)]
pub(super) struct Chapel {
    vent: f32,
    tongue: f32,
    door: f32,
    aim: f32,
    air: Air,
    duct: Ducts,
    light: Reading,
    mean: f32,
    card: bool,
    read: bool,
}
impl Default for Chapel {
    fn default() -> Self {
        Self::open([0.04, 0.85, 0.8, 0.14], Air::banked(), false, false)
    }
}
impl Chapel {
    fn open([vent, tongue, door, aim]: [f32; 4], air: Air, card: bool, read: bool) -> Self {
        let duct = Ducts::opened(vent, door, tongue);
        let mean = air.mean();
        let light = Reading::through(&air, aim);
        Self {
            vent,
            tongue,
            door,
            aim,
            air,
            duct,
            light,
            mean,
            card,
            read,
        }
    }
    fn visible(&self) -> bool {
        self.card && 1.0 - self.light.transmittance > 0.10 && self.light.received > 0.62
    }
}
impl Work<FIELDS> for Chapel {
    const COUNT: u32 = 8;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 => item(
                M::Vent,
                xy(603., 266. - 49. * self.vent),
                self.vent > 0.5,
                free,
            ),
            1 => item(
                M::Tongue,
                xy(404. + 82. * self.tongue, 372.),
                self.tongue > 0.1,
                free,
            ),
            2 => item(
                M::Door,
                xy(687. + 38. * self.door, 365.),
                self.door > 0.15,
                free,
            ),
            3 => swung(M::Hood, arm(LAMP, 42., self.aim), self.aim, true, free),
            4 => item(
                M::Card,
                if self.card { RIM } else { xy(557., 401.) },
                self.card,
                free,
            ),
            5 => item(
                M::Book,
                xy(652., 329.),
                self.visible() || self.read,
                free && self.visible(),
            ),
            6 => item(M::Stud, RIM, self.card, false),
            7 => item(M::RimLamp, LAMP, true, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=3 => Handle::Rail,
            4 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.vent = fraction(p.y, 266., 217.),
            1 => self.tongue = fraction(p.x, 404., 486.),
            2 => self.door = fraction(p.x, 687., 725.),
            3 => {
                self.aim = angle_at(p, LAMP, -0.26, 0.26);
                self.light = Reading::through(&self.air, self.aim);
                return;
            }
            _ => return,
        }
        self.duct = Ducts::opened(self.vent, self.door, self.tongue);
    }
    fn lift(&mut self, id: u32) {
        if id == 4 {
            self.card = false;
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 4 {
            self.card = p.distance(RIM) < 26.;
        }
    }
    fn advance(&mut self, dt: f32) {
        self.air.advect(&self.duct, dt);
        self.light = Reading::through(&self.air, self.aim);
        self.mean = self.air.mean();
    }
    fn touch(&mut self, id: u32) {
        if id == 5 && self.visible() {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 | 8 => self.light.received,
            2 => self.vent,
            3 => self.read.into(),
            4 => self.light.endpoint,
            5 => self.air.transect(),
            6 => 1.0 - self.light.transmittance,
            7 => self.mean,
            9 => self.light.transmittance,
            10 => self.light.aperture,
            11 => self.light.spot,
            12 => self.door,
            n if n >= exhibit::BULK => {
                let i = (n - exhibit::BULK) as usize;
                if i < CELLS {
                    self.air.0[i]
                } else {
                    self.light.upstream.get(i - CELLS).copied().unwrap_or(0.)
                }
            }
            _ => 0.,
        }
    }
    fn committed<'a>(&self, before: &'a Self) -> Cow<'a, Self> {
        self.rewind(before)
    }
    fn save(&self) -> [f32; FIELDS] {
        self.archive()
    }
    fn saved_field(&self, before: Option<&Self>, field: usize) -> f32 {
        self.field(before, field)
    }
    fn read(data: [f32; FIELDS]) -> Option<Self> {
        Self::restore(data)
    }
}
