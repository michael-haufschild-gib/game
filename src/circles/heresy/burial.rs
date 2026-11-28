use super::folio::*;
use crate::core::checkpoint::unit;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const LIP: Point = xy(635., 345.);
const SHOE: Point = xy(571., 369.);

#[derive(Clone)]
pub(super) struct Burial {
    aperture: f32,
    wick: f32,
    linen: bool,
    lever: f32,
    chock: bool,
    lift: f32,
    read: bool,
}
impl Default for Burial {
    fn default() -> Self {
        Self {
            aperture: 1.,
            wick: 456.,
            linen: false,
            lever: 0.,
            chock: false,
            lift: 0.,
            read: false,
        }
    }
}
impl Burial {
    fn shade(&self) -> f32 {
        4. * (507. - self.wick) / 31.
    }
    fn contrast(&self) -> f32 {
        let blur = 3. + self.aperture * 13.;
        let edge = (self.shade() / blur - 0.8).clamp(0., 1.);
        edge * (self.aperture * 2.8).min(1.) * (0.28 + 0.72 * f32::from(self.linen))
    }
    fn clear(&self) -> bool {
        self.chock && self.lift > 0.42 && self.contrast() > 0.72
    }
}

impl Work<7> for Burial {
    const COUNT: u32 = 8;
    fn item(&self, id: u32) -> Option<Prop> {
        let use_it = !self.read;
        Some(match id {
            0 => item(
                M::Shutter,
                xy(286. + 81. * self.aperture, 255.),
                self.aperture < 0.8,
                use_it,
            ),
            1 => item(M::RimLamp, xy(self.wick, 313.), true, use_it),
            2 => item(
                M::Linen,
                if self.linen { LIP } else { xy(310., 386.) },
                self.linen,
                use_it,
            ),
            3 => swung(
                M::Rocker,
                xy(695., 309. + 60. * self.lever),
                0.45 * self.lever,
                self.lever > 0.55,
                use_it,
            ),
            4 => item(
                M::Chock,
                if self.chock { SHOE } else { xy(381., 404.) },
                self.chock,
                use_it,
            ),
            5 => swung(
                M::Relief,
                xy(507., 348. - self.lift * 20.),
                -self.lift * 0.16,
                self.clear(),
                use_it && self.clear(),
            ),
            6 => item(M::Stud, LIP, self.linen, false),
            7 => item(M::Stud, SHOE, self.chock, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 | 3 => Handle::Rail,
            2 | 4 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.aperture = fraction(p.x, 286., 367.),
            1 => self.wick = p.x.clamp(284., 461.),
            3 => self.lever = fraction(p.y, 309., 369.),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        match id {
            2 => self.linen = false,
            4 => self.chock = false,
            _ => {}
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        match id {
            2 => self.linen = p.distance(LIP) < 27.,
            4 => self.chock = self.lift > 0.52 && p.distance(SHOE) < 27.,
            _ => {}
        }
    }
    fn advance(&mut self, dt: f32) {
        let stop = if self.chock { 0.50 } else { 0. };
        let support = self.lever.max(stop);
        self.lift += (support - self.lift) * (1. - (-dt * 5.).exp());
    }
    fn touch(&mut self, id: u32) {
        if id == 5 && self.clear() {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.contrast() * 0.6 + self.lift * 0.4,
            2 => self.lift,
            3 => f32::from(self.read),
            4 => self.shade(),
            5 => self.contrast(),
            7 => self.aperture,
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.aperture,
            self.wick,
            self.linen.into(),
            self.lever,
            self.chock.into(),
            self.lift,
            self.read.into(),
        ]
    }
    fn read([aperture, wick, l, lever, c, lift, r]: [f32; 7]) -> Option<Self> {
        let b = Self {
            aperture,
            wick,
            linen: flag(l)?,
            lever,
            chock: flag(c)?,
            lift,
            read: flag(r)?,
        };
        ([aperture, lever, lift].into_iter().all(unit)
            && (284.0..=461.).contains(&wick)
            && (!b.read || b.clear()))
        .then_some(b)
    }
}
