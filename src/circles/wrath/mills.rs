use super::material::{Fitting::*, flag, span, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const RACES: [Point; 2] = [xy(582.0, 362.0), xy(506.0, 363.0)];

#[derive(Clone)]
pub(super) struct Mills {
    split: f32,
    partition: u8,
    omega: [f32; 2],
    turn: [f32; 2],
    height: f32,
    climbed: bool,
}

impl Default for Mills {
    fn default() -> Self {
        Self {
            split: 0.82,
            partition: 1,
            omega: [0.0; 2],
            turn: [0.0; 2],
            height: 0.0,
            climbed: false,
        }
    }
}

impl Mills {
    fn discharge(&self) -> [f32; 2] {
        let first = self.split;
        let adverse = match self.partition {
            1 => first * 0.93,
            0 => first * 0.47,
            _ => 0.0,
        };
        [first, (1.0 - first - adverse).max(0.0)]
    }
    fn ready(&self) -> bool {
        self.height > 0.94
    }
    fn shaft(&self) -> f32 {
        // The two ropes share a drum. The slower wheel limits hauling and
        // differential travel pays out the slack that the faster wheel made.
        self.omega[0].min(self.omega[1]) - 0.66 * (self.omega[0] - self.omega[1]).abs() - 0.28
    }
}

impl Work<8> for Mills {
    const COUNT: u32 = 7;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.climbed;
        let paddle = self
            .partition
            .checked_sub(1)
            .map_or(xy(361.0, 397.0), |n| RACES[usize::from(n)]);
        Some(match id {
            0 => Splitter.at(xy(368.0 + 135.0 * self.split, 366.0), false, free),
            1 => Paddle.at(paddle, self.partition == 2, free),
            2 | 3 => {
                let i = (id - 2) as usize;
                let mut p = Wheel.at(xy(487.0 + 107.0 * i as f32, 315.0), false, false);
                p.angle = self.turn[i];
                p
            }
            4 => Ladder.at(
                xy(683.0, 416.0 - 60.0 * self.height),
                self.ready(),
                free && self.ready(),
            ),
            5 | 6 => Bollard.at(RACES[(id - 5) as usize], false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Rail,
            1 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.partition = 0;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.split = span(at.x, 368.0, 503.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.partition = nearest(at, &RACES, 27.0).map_or(0, |n| n as u8 + 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 4 {
            self.climbed = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        for (i, q) in self.discharge().into_iter().enumerate() {
            self.omega[i] += (q - self.omega[i]) * (dt * 2.4).min(1.0);
            self.turn[i] = (self.turn[i] + self.omega[i] * dt * 3.2) % std::f32::consts::TAU;
        }
        if !self.climbed {
            self.height = (self.height + self.shaft() * dt * 1.5).clamp(0.0, 1.0);
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.height,
            3 => f32::from(self.climbed),
            4 => self.omega[0],
            5 => self.omega[1],
            7 => self.split,
            8 => self.shaft(),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            self.split,
            f32::from(self.partition),
            self.omega[0],
            self.omega[1],
            self.turn[0],
            self.turn[1],
            self.height,
            f32::from(self.climbed),
        ]
    }
    fn read([split, part, a, b, ta, tb, height, done]: [f32; 8]) -> Option<Self> {
        let out = Self {
            split,
            partition: slot(part, 2)?,
            omega: [a, b],
            turn: [ta, tb],
            height,
            climbed: flag(done)?,
        };
        let ok = [split, a, b, height].into_iter().all(unit)
            && [ta, tb]
                .into_iter()
                .all(|v| (0.0..=std::f32::consts::TAU).contains(&v));
        (ok && (!out.climbed || out.ready())).then_some(out)
    }
}
