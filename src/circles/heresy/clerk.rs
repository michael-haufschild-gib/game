use super::folio::*;
use super::survey::Sight;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const WALL: f32 = 675.;
const LAMP_Y: f32 = 365.;
const REF_LAMP: f32 = 339.;
const REF_FIGURE: f32 = 503.;
const RAIL: f32 = 343.;
const HAND: f32 = 315.;

fn shadow(light: f32, object: f32, height: f32) -> f32 {
    LAMP_Y + (height - LAMP_Y) * (WALL - light) / (object - light)
}
fn registration(light: f32, figure: f32) -> [f32; 2] {
    [
        shadow(light, figure - 18., HAND),
        shadow(light, figure + 30., RAIL),
    ]
}

#[derive(Clone)]
pub(super) struct Clerk {
    wick: f32,
    figure: f32,
    seat: f32,
    read: bool,
    sight: Option<f32>,
}
impl Default for Clerk {
    fn default() -> Self {
        Self {
            wick: 286.,
            figure: 582.,
            seat: 370.,
            read: false,
            sight: None,
        }
    }
}
impl Clerk {
    fn eye(&self) -> f32 {
        // Observe a pin in the gallery rail from the seated eye, against its
        // diagram on the rear wall. Both eye and pin are below the cuff.
        let t = (WALL - self.seat) / (615. - self.seat);
        359. - 21. * t
    }
    fn witness(&self) -> bool {
        let [h, r] = registration(self.wick, self.figure);
        let [ih, ir] = registration(REF_LAMP, REF_FIGURE);
        (h - ih).abs() < 4. && (r - ir).abs() < 1.55 && (self.eye() - 323.).abs() < 1.28
    }
}
impl Work<4> for Clerk {
    const COUNT: u32 = 14;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        let [h, r] = registration(self.wick, self.figure);
        let [ih, ir] = registration(REF_LAMP, REF_FIGURE);
        Some(match id {
            0 => item(M::RimLamp, xy(self.wick, LAMP_Y), true, free),
            1 => item(M::Figure, xy(self.figure, 365.), true, free),
            2 => item(M::Seat, xy(self.seat, 395.), true, free),
            3 => item(
                M::Cuff,
                xy(699., 279.),
                self.witness(),
                self.witness() && free,
            ),
            4 | 5 => item(M::Cuff, xy(WALL, if id == 4 { h } else { r }), true, false),
            6 | 7 => item(
                M::Cuff,
                xy(WALL, if id == 6 { ih } else { ir }),
                false,
                false,
            ),
            8 => item(M::Stud, xy(615., 338.), false, false),
            9 => item(M::Stud, xy(WALL, self.eye()), self.witness(), false),
            10..=13 => {
                return Sight::Gallery.part(id - 10, self.sight, (ih - h) * 0.007, self.read);
            }
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        if id < 3 || id == 10 {
            Handle::Rail
        } else {
            Handle::Touch
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.wick = p.x.clamp(278., 397.),
            1 => self.figure = p.x.clamp(450., 600.),
            2 => self.seat = p.x.clamp(349., 568.),
            10 => self.sight = Some(Sight::Gallery.slope(p)),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 10 {
            Sight::Gallery.finish(p);
            self.sight = None;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 && self.witness() {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        let [h, r] = registration(self.wick, self.figure);
        let [ih, ir] = registration(REF_LAMP, REF_FIGURE);
        match f {
            0 => 1. - ((h - ih).abs() / 100.).min(1.),
            3 => self.read.into(),
            4 => h,
            5 => r,
            7 => self.eye(),
            8 => (ir - r).abs(),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 4] {
        [self.wick, self.figure, self.seat, self.read.into()]
    }
    fn read([wick, figure, seat, r]: [f32; 4]) -> Option<Self> {
        let s = Self {
            wick,
            figure,
            seat,
            read: flag(r)?,
            sight: None,
        };
        ((278.0..=397.).contains(&wick)
            && (450.0..=600.).contains(&figure)
            && (349.0..=568.).contains(&seat)
            && (!s.read || s.witness()))
        .then_some(s)
    }
}
