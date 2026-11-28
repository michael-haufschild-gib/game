use super::material::{Fitting::*, flag, span, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const MOORINGS: [Point; 2] = [xy(399.0, 354.0), xy(529.0, 350.0)];

#[derive(Clone)]
pub(super) struct Reach {
    moored: u8,
    blade: f32,
    released: bool,
    journey: f32,
    speed: f32,
    drift: f32,
    landed: bool,
}

impl Default for Reach {
    fn default() -> Self {
        Self {
            moored: 1,
            blade: 0.74,
            released: false,
            journey: 0.0,
            speed: 0.0,
            drift: 0.0,
            landed: false,
        }
    }
}

impl Reach {
    fn keel(&self) -> Point {
        xy(
            341.0 + 297.0 * self.journey,
            383.0 + crate::physics::traverse::ferry_displacement().0 + 27.0 * self.drift
                - 19.0 * (self.journey * std::f32::consts::PI).sin(),
        )
    }
    fn thrust(&self) -> f32 {
        let rope = match self.moored {
            1 => -0.75,
            2 => 1.0,
            _ => 0.0,
        };
        let incidence = (self.blade * 2.0 - 1.0) * 1.27;
        let current = 0.83 + 0.25 * self.journey;
        rope * (2.0 * incidence).sin() * current
    }
    fn docked(&self) -> bool {
        self.journey > 0.966 && self.drift < 0.25
    }
}

impl Work<7> for Reach {
    const COUNT: u32 = 9;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.landed;
        let p = self.keel();
        let ring = self
            .moored
            .checked_sub(1)
            .map_or(xy(p.x - 18.0, p.y - 9.0), |i| MOORINGS[usize::from(i)]);
        Some(match id {
            0 => Painter.at(ring, self.moored != 0, free),
            1 => Rudder.at(
                xy(p.x - 29.0, p.y - 25.0 + 24.0 * self.blade),
                self.thrust() > 0.34,
                true,
            ),
            2 => Mooring.at(xy(303.0, 367.0), self.released, free && !self.released),
            3 => {
                let mut hull = Ferry.at(p, self.docked(), false);
                hull.angle = self.drift * 0.075 + crate::physics::traverse::ferry_displacement().1;
                hull
            }
            4 | 5 => Bollard.at(MOORINGS[(id - 4) as usize], false, false),
            6 => Bollard.at(xy(669.0, 361.0), self.docked(), free && self.docked()),
            7 | 8 => {
                let service = self.landed || crate::physics::traverse::ferry_history();
                let near = id == 7;
                let mut cord =
                    BellCord.at(xy(if near { 278. } else { 703. }, 350.), false, service);
                cord.visible = service;
                cord
            }
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Loose,
            1 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.moored = 0;
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.moored = nearest(at, &MOORINGS, 30.0).map_or(0, |i| i as u8 + 1);
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.blade = span(at.y, self.keel().y - 25.0, self.keel().y - 1.0);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 2 {
            self.released = true;
        }
        if id == 6 {
            self.landed = true;
        }
        if matches!(id, 7 | 8) && (self.landed || crate::physics::traverse::ferry_history()) {
            self.moored = 2;
            self.released = true;
            self.landed = true;
            let east = if id == 7 {
                self.journey < 0.12
            } else {
                self.journey < 0.88
            };
            self.blade = if east { 0.81 } else { 0.19 };
        }
    }
    fn advance(&mut self, dt: f32) {
        if !self.released {
            return;
        }
        let drive = self.thrust();
        // A downstream bollard cannot swing this length of line across the
        // far landing, even if the helm is put hard over in the other direction.
        let radius = if self.moored == 2 { 1.0 } else { 0.26 };
        let tension = (self.journey - radius).max(0.0) * 6.0;
        self.speed += (drive * 0.44 - 0.95 * self.speed - tension) * dt;
        self.journey = (self.journey + self.speed * dt).clamp(0.0, 1.0);
        if self.journey == 0.0 || self.journey == 1.0 {
            self.speed = 0.0;
        }
        let leeway = if drive > 0.12 || (self.landed && drive < -0.12) {
            0.0
        } else {
            0.83
        };
        self.drift += (leeway - self.drift) * (dt * 2.0).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.journey,
            3 => f32::from(self.landed),
            4 => self.thrust(),
            5 => self.blade,
            7 => self.drift,
            8 => f32::from(self.released),
            9 => self.speed,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            f32::from(self.moored),
            self.blade,
            f32::from(self.released),
            self.journey,
            self.speed,
            self.drift,
            f32::from(self.landed),
        ]
    }
    fn read([ring, blade, release, journey, speed, drift, landed]: [f32; 7]) -> Option<Self> {
        let out = Self {
            moored: slot(ring, 2)?,
            blade,
            released: flag(release)?,
            journey,
            speed,
            drift,
            landed: flag(landed)?,
        };
        let water = [blade, journey, drift].into_iter().all(unit) && (-1.0..=1.0).contains(&speed);
        (water && (!out.landed || (out.released && out.moored == 2))).then_some(out)
    }
}
