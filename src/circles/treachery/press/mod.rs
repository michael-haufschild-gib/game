//! A bell drives a short impression stroke. On the return, a separate brake
//! has to absorb energy before the gripper can carry the newly printed sheet.
use super::ice::*;
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const PINS: [Point; 2] = [xy(469., 345.), xy(593., 350.)];
const BRAKES: [Point; 2] = [xy(605., 272.), xy(661., 297.)];
const BENCH: [Point; 2] = [xy(279., 310.), xy(307., 365.)];
const BED: [f32; 3] = [430., 505., 580.];

#[derive(Clone)]
pub(super) struct Press {
    roller: f32,
    ink: u8,
    sheets: [u8; 2],
    ratio: f32,
    gate: f32,
    float: f32,
    brake: u8,
    cycle: u8,
    travel: f32,
    velocity: f32,
    printed: bool,
    proof: u8,
    delivered: bool,
}
impl Default for Press {
    fn default() -> Self {
        Self {
            roller: 378.,
            ink: 0,
            sheets: [0; 2],
            ratio: 0.2,
            gate: 0.,
            float: 0.,
            brake: 1,
            cycle: 0,
            travel: 0.,
            velocity: 0.,
            printed: false,
            proof: 0,
            delivered: false,
        }
    }
}
impl Press {
    fn aligned(&self) -> bool {
        self.sheets == [1, 2]
    }
    fn stopped(&self) -> bool {
        self.cycle == 0
    }
    fn sound_stroke(&self) -> bool {
        let motion = match self.cycle {
            0 => self.travel == 0. && self.velocity == 0.,
            1 => self.velocity >= 0. && !self.printed && self.proof == 0,
            2 => self.velocity <= 0.,
            _ => false,
        };
        motion && (self.proof < 2 || self.printed) && (self.proof != 3 || self.travel <= 0.26)
    }
    fn sheet(&self, i: usize) -> Point {
        self.sheets[i]
            .checked_sub(1)
            .map_or(BENCH[i], |n| PINS[usize::from(n)])
    }
    fn roll(&mut self, x: f32) {
        let x = x.clamp(373., 637.);
        let low = x.min(self.roller) - 8.;
        let high = x.max(self.roller) + 8.;
        for (i, spot) in BED.iter().enumerate() {
            if (low..=high).contains(spot) {
                self.ink |= 1 << i;
            }
        }
        self.roller = x;
    }
    fn impact(&mut self) {
        self.travel = 1.;
        self.printed =
            self.aligned() && self.ink == 7 && self.velocity > 1.55 && self.velocity < 2.34;
        self.proof = if self.printed { 2 } else { 1 };
        self.velocity = 0.;
        self.cycle = 2;
    }
    fn press(&mut self, dt: f32) {
        let resistance = if self.brake == 1 {
            5.5 * self.float
        } else {
            0.15
        };
        self.velocity += dt * (0.32 + 3.0 * self.ratio - resistance * self.velocity);
        self.travel += self.velocity * dt;
        if self.travel >= 1. {
            self.impact();
        }
    }
    fn rewind(&mut self, dt: f32) {
        let resistance = if self.brake == 2 {
            0.8 + 5.8 * self.float
        } else {
            0.65
        };
        self.velocity += dt * (-2.3 - resistance * self.velocity);
        let before = self.travel;
        self.travel = (self.travel + dt * self.velocity).max(0.);
        if before > 0.26 && self.travel <= 0.26 && self.printed {
            self.proof = if self.velocity.abs() < 0.60 { 3 } else { 1 };
        }
        if self.travel == 0. {
            self.cycle = 0;
            self.velocity = 0.;
        }
    }
    fn start(&mut self) {
        let loaded = self.sheets.iter().all(|n| *n > 0);
        if self.stopped() && loaded && !self.delivered {
            self.printed = false;
            self.proof = 0;
            self.travel = 0.;
            self.velocity = 0.;
            self.cycle = 1;
        }
    }
}

mod projection;
