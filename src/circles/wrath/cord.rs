use super::material::{Fitting::*, flag, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const EYES: [Point; 2] = [xy(400.0, 367.0), xy(455.0, 352.0)];
const BLOCK: Point = xy(532.0, 389.0);

#[derive(Clone)]
pub(super) struct Cord {
    ring: u8,
    strop: bool,
    end: Point,
    yaw: f32,
    lift: f32,
    paid: f32,
    counted: bool,
}

impl Default for Cord {
    fn default() -> Self {
        Self {
            ring: 1,
            strop: false,
            end: xy(595.0, 359.0),
            yaw: 0.0,
            lift: 0.0,
            paid: 0.0,
            counted: false,
        }
    }
}

impl Cord {
    fn ninth(&self) -> Point {
        xy(569., 438. - 55. * self.paid)
    }
    fn axle(&self) -> Point {
        xy(BLOCK.x, BLOCK.y - 24.0 * self.lift)
    }
    fn tension(&self) -> f32 {
        let p = self.axle();
        let dx = self.end.x - p.x;
        let rise = (p.y - self.end.y).max(0.0);
        let reach = dx.hypot(rise).max(1.0);
        let force = ((reach - 50.0) / 115.0).clamp(0.0, 1.0);
        let normal = 1.12 - 0.86 * self.lift + force * rise / reach * 0.86;
        force * (dx / reach).max(0.0) - normal
    }
}

impl Work<8> for Cord {
    const COUNT: u32 = 10;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.counted;
        let ring = self
            .ring
            .checked_sub(1)
            .map_or(xy(417.0, 397.0), |n| EYES[usize::from(n)]);
        let axle = self.axle();
        Some(match id {
            0 => Mooring.at(ring, self.ring == 2, free),
            1 => Strop.at(
                if self.strop { axle } else { xy(343.0, 394.0) },
                self.strop,
                free,
            ),
            2 => BellCord.at(self.end, self.tension() > 0.25, free),
            3 => Sheave.at(axle, self.lift > 0.72, false),
            4 | 5 => Bollard.at(EYES[(id - 4) as usize], false, false),
            6 => BellCord.at(
                xy(569.0, 403.0 - 55.0 * self.paid),
                self.paid > 0.94,
                free && self.paid > 0.94,
            ),
            7 => WitnessBox.at(xy(434.0, 391.0 - 12.0 * self.yaw), self.yaw > 0.8, false),
            8 => super::deposition::item(33),
            9 => GaugeBoard.at(self.ninth(), self.paid > 0.94, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 | 8 => Handle::Loose,
            2 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.ring = 0;
        }
        if id == 1 {
            self.strop = false;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 2 {
            self.end = xy(at.x.clamp(530.0, 710.0), at.y.clamp(258.0, 411.0));
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 8 {
            super::deposition::blot(at, self.ninth(), self.paid);
        }
        if id == 0 {
            self.ring = nearest(at, &EYES, 27.0).map_or(0, |i| i as u8 + 1);
        }
        if id == 1 {
            self.strop = at.distance(self.axle()) < 29.0;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 6 {
            self.counted = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.counted {
            return;
        }
        let target = f32::from(self.ring == 2);
        self.yaw += (target - self.yaw) * (dt * 3.1).min(1.0);
        let support = f32::from(self.strop) * self.yaw * self.yaw;
        self.lift += (support - self.lift) * (dt * 4.0).min(1.0);
        let sliding = self.tension().max(0.0);
        self.paid = (self.paid + dt * sliding * 0.76).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.paid,
            3 => f32::from(self.counted),
            4 => self.tension(),
            5 => self.lift,
            7 => self.yaw,
            8 => self.paid,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            f32::from(self.ring),
            f32::from(self.strop),
            self.end.x,
            self.end.y,
            self.yaw,
            self.lift,
            self.paid,
            f32::from(self.counted),
        ]
    }
    fn read([ring, strop, x, y, yaw, lift, paid, end]: [f32; 8]) -> Option<Self> {
        let strop = flag(strop)?;
        let out = Self {
            ring: slot(ring, 2)?,
            strop,
            end: xy(x, y),
            yaw,
            paid,
            lift,
            counted: flag(end)?,
        };
        let reach = (530.0..=710.0).contains(&x) && (258.0..=411.0).contains(&y);
        (reach && unit(yaw) && unit(lift) && unit(paid) && (!out.counted || paid > 0.94))
            .then_some(out)
    }
}
