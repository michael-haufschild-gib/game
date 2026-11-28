use super::kitchen::{Kitchen, scalar};
use crate::core::checkpoint::unit;
use crate::core::props::{Point, Prop};
use crate::core::rig::Grip;

const SKIM: Point = Point::new(285., 398.);
const THROAT: Point = Point::new(653., 365.);
const JAWS: [f32; 3] = [348., 445., 539.];
const HEIGHT: f32 = 314.;

pub(super) struct Mouths {
    jaws: [f32; 3],
    mounted: bool,
    progress: f32,
    roll: f32,
    returning: bool,
    caught: bool,
    read: bool,
    depth: f32,
}

impl Default for Mouths {
    fn default() -> Self {
        Self {
            jaws: [0.; 3],
            mounted: false,
            progress: 0.,
            roll: 0.,
            returning: false,
            caught: false,
            read: false,
            depth: 0.,
        }
    }
}

impl Mouths {
    fn outflow(&self) -> f32 {
        if self.read {
            0.0
        } else {
            0.15 * self.depth.sqrt()
        }
    }
    fn aperture(&self, i: usize, g: &Grip) -> f32 {
        g.at(i as u32 + 1)
            .map_or(self.jaws[i], |p| ((HEIGHT - p.y) / 58.).clamp(0., 1.))
    }
    fn streams(&self, g: &Grip) -> [f32; 2] {
        let supply = self.aperture(0, g);
        let split = self.aperture(1, g);
        [supply * (1. - split), supply * split * self.aperture(2, g)]
    }
    fn position(&self) -> Point {
        if self.returning {
            return Point::new(
                358. + 293. * self.progress,
                411. + 5. * (self.progress * std::f32::consts::PI).sin(),
            );
        }
        let y = 376. - self.depth * 12. - (self.progress * std::f32::consts::PI).sin() * 5.;
        Point::new(358. + 293. * self.progress, y)
    }
    fn advance_paper(&mut self, dt: f32, fast: f32, under: f32, gripped: bool) {
        if self.returning {
            self.progress = (self.progress - dt * 0.47).max(0.);
            if self.progress == 0. {
                self.returning = false;
                self.roll = 0.;
            }
            return;
        }
        if self.caught {
            return;
        }
        self.roll = (self.roll + dt * (fast * 1.65 - under * 0.17)).clamp(0., 1.);
        self.progress = (self.progress + dt * (fast * 0.75 + under * 0.39) * self.depth).min(1.);
        if self.progress >= 1. {
            self.caught = self.mounted && !gripped && self.roll < 0.23 && under > 0.18;
            self.returning = !self.caught;
        }
    }
}

impl Kitchen for Mouths {
    const PROPS: u32 = 7;
    const HANDLES: u32 = 4;
    const FIELDS: usize = 10;

    fn item(&self, id: u32, g: &Grip) -> Option<Prop> {
        let edit = !self.read;
        let p = match id {
            0 => {
                let p = if self.mounted { THROAT } else { SKIM };
                return Some(g.show(id, Prop::material(219, p, self.mounted, edit)));
            }
            1..=3 => {
                let i = id as usize - 1;
                let a = self.aperture(i, g);
                let mut jaw = Prop::material(
                    219 + id as u16,
                    Point::new(JAWS[i], HEIGHT - 58. * a),
                    a > 0.15,
                    edit,
                );
                jaw.angle = -0.83 * a;
                jaw
            }
            4 => {
                let mut oil =
                    Prop::material(223, self.position(), self.caught, edit && self.caught);
                oil.angle = self.roll * std::f32::consts::PI;
                oil
            }
            5 => Prop::material(17, THROAT, self.mounted, false),
            6 => Prop::material(20, Point::new(612., 416.), self.returning, false),
            _ => return None,
        };
        Some(p)
    }

    fn drop_at(&mut self, id: u32, p: Point) {
        match id {
            0 => {
                self.mounted = p.distance(THROAT) <= 29.;
                if !self.mounted && self.caught {
                    self.caught = false;
                    self.returning = true;
                }
            }
            1..=3 => self.jaws[id as usize - 1] = ((HEIGHT - p.y) / 58.).clamp(0., 1.),
            _ => {}
        }
    }

    fn touch(&mut self, id: i32) {
        if id == 4 && self.caught {
            self.read = true;
        }
    }

    fn tick(&mut self, dt: f32, g: &Grip) {
        if self.read {
            return;
        }
        let [fast, under] = self.streams(g);
        let inflow = (fast + under) * (1. - self.depth);
        let outflow = self.outflow();
        self.depth = (self.depth + dt * (inflow - outflow)).clamp(0., 1.);
        self.advance_paper(dt, fast, under, g.at(0).is_some());
    }

    fn meter(&self, i: u32, g: &Grip) -> f32 {
        let [fast, under] = self.streams(g);
        match i {
            0 => {
                if self.caught {
                    1.
                } else {
                    self.progress * 0.8
                }
            }
            1 => self.depth,
            2 => self.aperture(0, g),
            3 => f32::from(self.read),
            4 => fast,
            5 => under,
            6 => fast + under,
            7 => self.roll,
            8 => f32::from(self.returning),
            9 => self.outflow(),
            _ => 0.,
        }
    }

    fn saved(&self, i: usize) -> f32 {
        scalar(
            &[
                self.jaws[0],
                self.jaws[1],
                self.jaws[2],
                f32::from(self.mounted),
                self.progress,
                self.roll,
                f32::from(self.returning),
                f32::from(self.caught),
                f32::from(self.read),
                self.depth,
            ],
            i,
        )
    }

    fn restore(d: &[f32]) -> Option<Self> {
        let &[a, b, c, mount, p, roll, returning, caught, read, depth] = d else {
            return None;
        };
        if ![a, b, c, p, roll, depth].into_iter().all(unit)
            || ![mount, returning, caught, read]
                .into_iter()
                .all(crate::core::checkpoint::bit)
        {
            return None;
        }
        if caught == 1. && (mount != 1. || returning == 1. || p != 1.) || read == 1. && caught != 1.
        {
            return None;
        }
        Some(Self {
            jaws: [a, b, c],
            mounted: mount == 1.,
            progress: p,
            roll,
            returning: returning == 1.,
            caught: caught == 1.,
            read: read == 1.,
            depth,
        })
    }
}
