use super::material::{Material, bit, item, rail, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Kind, Point, Prop};
use crate::core::rig::nearest;

const PORTS: [Point; 2] = [xy(478.0, 355.0), xy(549.0, 313.0)];

#[derive(Clone)]
pub(super) struct Bellows {
    patch: u8,
    return_arm: f32,
    valve: f32,
    cycle: f32,
    call: f32,
    reply: f32,
    observed: u8,
    read: bool,
}

impl Default for Bellows {
    fn default() -> Self {
        Self {
            patch: 0,
            return_arm: 0.12,
            valve: 0.17,
            cycle: 0.0,
            call: 0.0,
            reply: 0.0,
            observed: 0,
            read: false,
        }
    }
}

impl Bellows {
    fn tongue(&self, id: u32) -> Prop {
        let (x, pressure) = if id == 6 {
            (635.0, self.call)
        } else {
            (674.0, self.reply)
        };
        item(
            Material::Ribbon,
            xy(x, 290.0 - 24.0 * pressure),
            false,
            false,
        )
    }
    fn separation(&self) -> f32 {
        self.call - self.reply
    }
    fn drives(&self) -> (f32, f32) {
        let cam = (self.cycle * std::f32::consts::TAU).sin();
        if self.patch == 2 {
            return (0.70 + cam * 0.04, 0.72 - cam * 0.04);
        }
        let seal = if self.patch == 1 { 0.98 } else { 0.19 };
        let flap = (self.valve * 2.0 - 1.0).clamp(0.0, 1.0);
        let backfill = (1.0 - flap) * 0.47;
        let impulse = seal * cam.max(0.0);
        let echo = seal * flap * self.return_arm * (-cam).max(0.0);
        (
            impulse + backfill * (1.0 - impulse),
            echo + backfill * (1.0 - echo),
        )
    }
    fn detect(&mut self) {
        if self.observed == 0 && self.call > 0.59 && self.separation() > 0.49 {
            self.observed = 1;
        }
        if self.observed == 1 && self.reply > 0.54 && self.separation() < -0.44 {
            self.observed = 2;
        }
    }
}

impl Work<8> for Bellows {
    const COUNT: u32 = 9;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        let at = self
            .patch
            .checked_sub(1)
            .map_or(xy(303.0, 392.0), |n| PORTS[usize::from(n)]);
        let prop = match id {
            0 => item(Material::Kerchief, at, self.patch != 0, free),
            1 => Prop::staged(
                Kind::Ballast,
                xy(363.0 + 75.0 * self.return_arm, 377.0),
                false,
                free,
            ),
            2 => item(
                Material::Valve,
                xy(573.0, 326.0 + 62.0 * self.valve),
                self.valve > 0.70,
                free,
            ),
            3 => item(
                Material::Horn,
                xy(676.0, 320.0),
                self.observed == 2,
                free && self.observed == 2,
            ),
            4 | 5 => item(Material::Valve, PORTS[(id - 4) as usize], false, false),
            6 | 7 => self.tongue(id),
            8 => item(
                Material::Bellows,
                xy(480.0, 372.0),
                self.observed == 2,
                false,
            ),
            _ => return None,
        };
        Some(prop)
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Loose,
            1 | 2 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.patch = 0;
        }
        self.observed = 0;
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.return_arm = rail(at.x, 363.0, 438.0);
        }
        if id == 2 {
            self.valve = rail(at.y, 326.0, 388.0);
        }
        self.observed = 0;
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.patch = nearest(at, &PORTS, 27.0).map_or(0, |i| i as u8 + 1);
        }
        self.observed = 0;
    }
    fn touch(&mut self, id: u32) {
        if id == 3 {
            self.read = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.read {
            return;
        }
        self.cycle = (self.cycle + dt * 0.52) % 1.0;
        let (call, reply) = self.drives();
        let vent = (dt * 13.0).min(1.0);
        self.call += (call - self.call) * vent;
        self.reply += (reply - self.reply) * vent;
        self.detect();
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => f32::from(self.observed) * 0.5,
            3 => f32::from(self.read),
            4 => self.call,
            5 => self.reply,
            7 => self.cycle,
            8 => self.valve,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 8] {
        [
            f32::from(self.patch),
            self.return_arm,
            self.valve,
            self.cycle,
            self.call,
            self.reply,
            f32::from(self.observed),
            f32::from(self.read),
        ]
    }
    fn read([patch, return_arm, valve, cycle, call, reply, seen, done]: [f32; 8]) -> Option<Self> {
        let observed = slot(seen, 2)?;
        let read = bit(done)?;
        let out = Self {
            patch: slot(patch, 2)?,
            return_arm,
            valve,
            cycle,
            call,
            reply,
            observed,
            read,
        };
        let levels = [return_arm, valve, cycle, call, reply]
            .into_iter()
            .all(unit);
        let source = observed < 2 || (out.patch == 1 && valve > 0.5 && return_arm > 0.5);
        (levels && source && (!read || observed == 2)).then_some(out)
    }
}
