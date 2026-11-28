use super::hardware::{Piece::*, flag, p, span};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const ARMS: [Point; 2] = [p(430.0, 365.0), p(477.0, 365.0)];

#[derive(Clone)]
pub(super) struct Rehearsal {
    pig: u8,
    lamp: f32,
    phase: f32,
    hand: bool,
    boat: bool,
    read: bool,
    scrubbing: bool,
}
impl Default for Rehearsal {
    fn default() -> Self {
        Self {
            pig: 0,
            lamp: 320.0,
            phase: 0.05,
            hand: false,
            boat: false,
            read: false,
            scrubbing: false,
        }
    }
}
impl Rehearsal {
    fn ray(&self, x: f32, depth: f32) -> f32 {
        self.lamp + (x - self.lamp) * depth
    }
    fn survey(&self) -> bool {
        self.pig == 2
            && (self.ray(529.0, 1.72) - 620.0).abs() < 7.5
            && (self.ray(554.0, 1.55) - 638.0).abs() < 8.0
    }
    fn expose(&mut self) {
        if !self.survey() {
            self.hand = false;
            self.boat = false;
            return;
        }
        self.boat |= (0.09..=0.39).contains(&self.phase);
        self.hand |= (0.42..=0.70).contains(&self.phase);
    }
    fn drop(&self) -> f32 {
        let descent = ((self.phase - 0.42) / 0.35).clamp(0.0, 1.0);
        if self.phase < 0.86 {
            descent
        } else {
            (1.0 - self.phase) / 0.14
        }
    }
}
impl Work<6> for Rehearsal {
    const COUNT: u32 = 8;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.read;
        let pig = self
            .pig
            .checked_sub(1)
            .map_or(p(310.0, 405.0), |n| ARMS[usize::from(n)]);
        Some(match id {
            0 => Pig.at(pig, self.pig == 2, free),
            1 => Lamp.at(p(self.lamp, 384.0), self.survey(), free),
            2 => Model.at(p(486.0 + self.phase * 87.0, 395.0), self.scrubbing, free),
            3 => Plate.at(
                p(655.0, 354.0),
                self.hand && self.boat,
                free && self.hand && self.boat,
            ),
            4 | 5 => Mortise.at(ARMS[(id - 4) as usize], false, false),
            6 => Curtain.at(p(558.0, 278.0 + 57.0 * self.drop()), false, false),
            7 => Cast.at(p(self.ray(529.0, 1.72), 332.0), self.hand, false),
            _ => return None,
        })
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
            self.pig = 0;
        }
        if id == 2 {
            self.scrubbing = true;
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.pig = nearest(at, &ARMS, 23.0).map_or(0, |n| n as u8 + 1);
        }
        if id == 2 {
            self.scrubbing = false;
        }
        self.expose();
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.lamp = at.x.clamp(320.0, 482.0);
        }
        if id == 2 {
            self.phase = span(at.x, 486.0, 573.0);
        }
        self.expose();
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
        if !self.scrubbing {
            self.phase = (self.phase + dt * 0.24) % 1.0;
        }
        self.expose();
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => (f32::from(self.hand) + f32::from(self.boat)) * 0.5,
            3 => f32::from(self.read),
            4 => self.ray(529.0, 1.72),
            5 => self.ray(554.0, 1.55),
            7 => self.phase,
            8 => self.drop(),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 6] {
        [
            f32::from(self.pig),
            self.lamp,
            self.phase,
            f32::from(self.hand),
            f32::from(self.boat),
            f32::from(self.read),
        ]
    }
    fn read([pig, lamp, phase, hand, boat, end]: [f32; 6]) -> Option<Self> {
        let out = Self {
            pig: slot(pig, 2)?,
            lamp,
            phase,
            hand: flag(hand)?,
            boat: flag(boat)?,
            read: flag(end)?,
            scrubbing: false,
        };
        let evidence =
            (!(out.hand || out.boat) || out.survey()) && (!out.read || (out.hand && out.boat));
        ((320.0..=482.0).contains(&lamp) && unit(phase) && evidence).then_some(out)
    }
}
