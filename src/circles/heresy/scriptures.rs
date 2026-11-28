//! Two finite front-surface mirrors. A ray must strike the second silvered
//! strip before that strip can restore the page's handedness on the cloth.
use super::folio::*;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};

const MIRRORS: [Point; 2] = [xy(418., 356.), xy(540., 262.)];
const CARD: Point = xy(669., 325.);
const TACK: Point = xy(638., 341.);
const EDGE: f32 = 34.;

#[derive(Clone)]
pub(super) struct Scriptures {
    angles: [f32; 2],
    card: f32,
    tear: bool,
    read: bool,
}
impl Default for Scriptures {
    fn default() -> Self {
        Self {
            angles: [0.13, -0.48],
            card: -0.43,
            tear: false,
            read: false,
        }
    }
}

struct Beam {
    bounce: Option<Point>,
    end: f32,
    angle: f32,
}
fn direction(angle: f32) -> Point {
    xy(angle.cos(), angle.sin())
}
fn cross(a: Point, b: Point) -> f32 {
    a.x * b.y - a.y * b.x
}

impl Scriptures {
    fn trace(&self) -> Beam {
        let [first, second] = MIRRORS;
        let first_ray = 2. * self.angles[0];
        let forward = direction(first_ray);
        let silver = direction(self.angles[1]);
        let den = cross(forward, silver);
        let delta = xy(second.x - first.x, second.y - first.y);
        let t = cross(delta, silver) / den;
        let u = cross(delta, forward) / den;
        let reflection = den.abs() > 0.0001 && t > 0. && u.abs() <= EDGE;
        let (origin, ray) = if reflection {
            (arm(first, t, first_ray), 2. * self.angles[1] - first_ray)
        } else {
            (first, first_ray)
        };
        let end = if ray.cos() > 0.01 {
            origin.y + (CARD.x - origin.x) * ray.tan()
        } else {
            -200.
        };
        Beam {
            bounce: reflection.then_some(origin),
            end,
            angle: ray,
        }
    }
    fn mirror(&self, i: usize) -> Prop {
        let angle = self.angles[i];
        swung(
            M::Mirror,
            arm(MIRRORS[i], EDGE, angle),
            angle,
            true,
            !self.read,
        )
    }
    fn scale(&self, beam: &Beam) -> f32 {
        1. / (beam.angle - self.card).cos().abs().max(0.10)
    }
    fn legible(&self) -> bool {
        let b = self.trace();
        self.tear && b.bounce.is_some() && (b.end - CARD.y).abs() < 11. && self.scale(&b) < 1.012
    }
}
impl Work<5> for Scriptures {
    const COUNT: u32 = 10;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        let beam = self.trace();
        Some(match id {
            0 | 1 => self.mirror(id as usize),
            2 => item(
                M::Tear,
                if self.tear { TACK } else { xy(368., 402.) },
                self.tear,
                free,
            ),
            3 => swung(
                M::Frame,
                arm(CARD, 42., self.card - std::f32::consts::FRAC_PI_2),
                self.card,
                true,
                free,
            ),
            4 => item(
                M::Page,
                xy(695., 377.),
                self.legible(),
                free && self.legible(),
            ),
            5 => item(M::Stud, TACK, self.tear, false),
            6 => item(M::Card, CARD, beam.bounce.is_some(), false),
            7 => item(
                M::Stud,
                beam.bounce.unwrap_or(MIRRORS[1]),
                beam.bounce.is_some(),
                false,
            ),
            8 => item(
                M::Stud,
                xy(CARD.x, beam.end.clamp(160., 429.)),
                beam.bounce.is_some(),
                false,
            ),
            9 => item(M::Book, xy(288., 356.), true, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 | 3 => Handle::Rail,
            2 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 | 1 => self.angles[id as usize] = angle_at(p, MIRRORS[id as usize], -0.65, 0.4),
            3 => self.card = (p.x - CARD.x).atan2(CARD.y - p.y).clamp(-0.78, 0.78),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 2 {
            self.tear = false;
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        if id == 2 {
            self.tear = p.distance(TACK) < 25.;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 && self.legible() {
            self.read = true;
        }
    }
    fn meter(&self, f: u32) -> f32 {
        let b = self.trace();
        match f {
            0 => 1. - ((b.end - CARD.y).abs() / 110.).min(1.),
            3 => self.read.into(),
            4 => b.end,
            5 => self.scale(&b),
            7 => f32::from(b.bounce.is_some()),
            8 => b.angle,
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 5] {
        [
            self.angles[0],
            self.angles[1],
            self.card,
            self.tear.into(),
            self.read.into(),
        ]
    }
    fn read([a, b, card, t, r]: [f32; 5]) -> Option<Self> {
        let s = Self {
            angles: [a, b],
            card,
            tear: flag(t)?,
            read: flag(r)?,
        };
        (s.angles.iter().all(|n| (-0.65..=0.4).contains(n))
            && (-0.78..=0.78).contains(&card)
            && (!s.read || s.legible()))
        .then_some(s)
    }
}
