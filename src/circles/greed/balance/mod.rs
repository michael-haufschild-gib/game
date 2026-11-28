mod beam;
mod record;
pub(crate) use record::migrate_balance;

use super::metal::{Metal, frac, prop, xy};
use super::roller::Roller;
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use std::borrow::Cow;

#[derive(Clone)]
pub(super) struct Balance {
    left: f32,
    right: f32,
    tare: f32,
    box_on: bool,
    bowls_on: bool,
    zeroed: bool,
    compared: bool,
    adjusting: bool,
    tilt: f32,
    velocity: f32,
    read: bool,
    roller: Roller,
}

impl Default for Balance {
    fn default() -> Self {
        Self {
            left: 0.72,
            right: 0.32,
            tare: 0.18,
            box_on: true,
            bowls_on: false,
            zeroed: false,
            compared: false,
            adjusting: false,
            tilt: -0.2,
            velocity: 0.,
            read: false,
            roller: Roller::default(),
        }
    }
}

impl Work<12> for Balance {
    const COUNT: u32 = 7;

    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        Some(match id {
            0 | 1 => prop(Metal::Pan, self.pan(id == 1), 0., self.zeroed, free),
            2 => prop(Metal::Tare, xy(431. + 84. * self.tare, 285.), self.tilt, self.zeroed, free),
            3 => prop(Metal::Box, self.load(false), 0., self.box_on, free),
            4 => prop(Metal::Bowls, self.load(true), 0., self.bowls_on, free),
            5 => {
                let mut paper = prop(
                    Metal::Receipt, self.thumb(), 0., self.read, self.accessible() && free,
                );
                paper.visible = self.drawer() > 0.;
                paper
            }
            6 => prop(Metal::Beam, xy(473., 275.), self.tilt, self.zeroed, false),
            _ => return None,
        })
    }

    fn handle(&self, id: u32) -> Handle {
        match id {
            0..=2 => Handle::Rail,
            3 | 4 => Handle::Loose,
            _ => Handle::Touch,
        }
    }

    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.left = self.setting_for(false, at.x),
            1 => self.right = self.setting_for(true, at.x),
            2 => self.tare = frac(at.x, 431., 515.),
            _ => {}
        }
    }

    fn lift(&mut self, id: u32) {
        match id {
            0..=2 => self.adjusting = true,
            3 => self.box_on = false,
            4 => self.bowls_on = false,
            _ => {}
        }
    }

    fn place(&mut self, id: u32, at: Point) {
        match id {
            0..=2 => self.adjusting = false,
            3 => self.box_on = self.receives(false, at),
            4 => self.bowls_on = self.receives(true, at),
            _ => {}
        }
    }

    fn advance(&mut self, dt: f32) { self.advance_beam(dt); }

    fn touch(&mut self, id: u32) {
        if id == 5 && self.accessible() && self.compared {
            self.read = true;
            self.roller.speed = 0.;
        }
    }

    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => f32::from(self.zeroed) * 0.5 + f32::from(self.compared) * 0.5,
            3 => self.read.into(),
            4 => self.tilt,
            5 => self.moment(),
            7 => self.tare,
            8 => self.zeroed.into(),
            10 => self.roller.travel,
            11 => self.roller.speed,
            12 => self.extension(),
            13 => self.compared.into(),
            14 => self.matched().into(),
            15 => self.calibrated().into(),
            16 => self.settled().into(),
            _ => 0.,
        }
    }

    fn committed<'a>(&self, before: &'a Self) -> Cow<'a, Self> {
        let mut out = before.clone();
        out.roller = self.roller;
        Cow::Owned(out)
    }

    fn save(&self) -> [f32; 12] { self.record() }
    fn read(data: [f32; 12]) -> Option<Self> { Self::from_record(data) }
}
