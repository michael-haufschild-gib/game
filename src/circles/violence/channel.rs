use super::hardware::{Piece::*, flag, p, span};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const EYES: [Point; 2] = [p(426.0, 376.0), p(538.0, 350.0)];
const LEFT: f32 = 372.0;
const WET_CENTER: f32 = 0.65;

#[derive(Clone)]
pub(super) struct Channel {
    sling: f32,
    ring: u8,
    load: f32,
    travel: f32,
    roll: f32,
    done: bool,
}

impl Default for Channel {
    fn default() -> Self {
        Self {
            sling: 0.30,
            ring: 1,
            load: 0.0,
            travel: 0.0,
            roll: 0.0,
            done: false,
        }
    }
}

impl Channel {
    fn plank(&self) -> Point {
        p(LEFT + 242.0 * self.travel, 390.0 - 28.0 * self.load)
    }
    fn heel(&self) -> f32 {
        self.load * (WET_CENTER - self.sling) * 1.9
    }
    fn passable(&self) -> bool {
        self.travel > 0.92 && self.roll.abs() < 0.12
    }
}

impl Work<6> for Channel {
    const COUNT: u32 = 7;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.done;
        let plank = self.plank();
        let ring = self
            .ring
            .checked_sub(1)
            .map_or(p(344.0, 402.0), |n| EYES[usize::from(n)]);
        let mut beam = Plank.at(plank, self.passable(), false);
        beam.angle = self.roll;
        Some(match id {
            0 => Sling.at(
                p(plank.x - 58.0 + 116.0 * self.sling, plank.y - 11.0),
                false,
                free,
            ),
            1 => Guy.at(ring, self.ring == 2, free),
            2 => Hawse.at(p(310.0, 352.0 + 51.0 * self.load), self.load > 0.72, free),
            3 => beam,
            4 | 5 => Mortise.at(EYES[(id - 4) as usize], false, false),
            6 => Trestle.at(p(651.0, 365.0), self.passable(), free && self.passable()),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 2 => Handle::Rail,
            1 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.ring = 0;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.sling = span(at.x, self.plank().x - 58.0, self.plank().x + 58.0),
            2 => self.load = span(at.y, 352.0, 403.0),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.ring = nearest(at, &EYES, 30.0).map_or(0, |n| n as u8 + 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 6 {
            self.done = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.done {
            return;
        }
        self.roll += (self.heel() - self.roll) * (dt * 4.1).min(1.0);
        let supported = (1.0 - self.roll.abs() / 0.14).clamp(0.0, 1.0);
        let pulling = f32::from(self.ring == 2) * (self.load - 0.60).max(0.0) * 3.0 * supported;
        self.travel = (self.travel + dt * pulling * 0.47).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.travel,
            3 => f32::from(self.done),
            4 => self.roll,
            5 => WET_CENTER,
            7 => self.load,
            8 => self.sling,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 6] {
        [
            self.sling,
            f32::from(self.ring),
            self.load,
            self.travel,
            self.roll,
            f32::from(self.done),
        ]
    }
    fn read([sling, ring, load, travel, roll, end]: [f32; 6]) -> Option<Self> {
        let out = Self {
            sling,
            ring: slot(ring, 2)?,
            load,
            travel,
            roll,
            done: flag(end)?,
        };
        ([sling, load, travel].into_iter().all(unit)
            && (-0.68..=1.24).contains(&roll)
            && (!out.done || out.passable()))
        .then_some(out)
    }
}
