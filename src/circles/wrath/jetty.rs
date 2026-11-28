use super::material::{Fitting::*, flag, span, xy};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const PILES: [Point; 3] = [xy(449.0, 354.0), xy(528.0, 354.0), xy(611.0, 354.0)];
const PROP: Point = xy(615.0, 391.0);

#[derive(Clone)]
pub(super) struct Jetty {
    tray: f32,
    board: u8,
    braced: bool,
    floating: bool,
    known: bool,
    phase: f32,
    unwrapped: bool,
}

impl Default for Jetty {
    fn default() -> Self {
        Self {
            tray: 0.94,
            board: 0,
            braced: false,
            floating: false,
            known: false,
            phase: 0.0,
            unwrapped: false,
        }
    }
}

impl Jetty {
    fn board_end(&self, free: bool) -> Prop {
        let tip = self
            .board
            .checked_sub(1)
            .map_or(xy(369., 354.), |n| PILES[usize::from(n)]);
        let mut plank = Plank.at(tip, self.board > 0, free);
        // The pile bears the measuring end. The listening tray floats
        // independently and can be moved without pulling on the timber.
        plank.angle = (-46.0_f32).atan2(58.);
        plank
    }
    fn pile_brace(&self, free: bool) -> Prop {
        let foot = if self.braced { PROP } else { xy(307., 417.) };
        let mut brace = Strop.at(foot, self.braced, free);
        brace.angle = if self.braced {
            (-43.0_f32).atan2(-17.)
        } else {
            (-21.0_f32).atan2(25.)
        };
        brace
    }
    fn noise(&self) -> f32 {
        (0.12 + self.tray * 0.94).min(1.0)
    }
    fn signal(&self) -> (f32, f32) {
        let impact = (self.phase * std::f32::consts::TAU * 2.0).sin().max(0.0) * (1.0 - self.phase);
        let (deck, wake) = match self.board {
            1 => (0.93, 0.14),
            2 => (0.21, 0.79),
            3 => (0.88, 0.90),
            _ => (0.02, 0.01),
        };
        (deck * impact, wake * impact)
    }
    fn coincidence(&self) -> bool {
        let (deck, wake) = self.signal();
        deck > 0.48 && wake > self.noise() + 0.34
    }
}

impl Work<7> for Jetty {
    const COUNT: u32 = 8;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.unwrapped;
        Some(match id {
            0 => Tray.at(
                xy(340.0 + 68.0 * self.tray, 402.0),
                self.noise() < 0.36,
                free,
            ),
            1 => self.board_end(free),
            2 => self.pile_brace(free),
            3 => WitnessBox.at(
                if self.floating {
                    xy(673.0, 395.0)
                } else {
                    xy(607.0, 373.0)
                },
                self.known,
                free && self.known,
            ),
            4..=6 => Pile.at(PILES[(id - 4) as usize], false, false),
            7 => Bollard.at(PROP, false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Rail,
            1 | 2 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.board = 0;
        }
        if id == 2 {
            self.braced = false;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.tray = span(at.x, 340.0, 408.0);
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 1 {
            self.board = nearest(at, &PILES, 26.0).map_or(0, |n| n as u8 + 1);
        }
        if id == 2 {
            self.braced = at.distance(PROP) < 26.0;
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 3 {
            if self.braced {
                self.unwrapped = true;
                super::deposition::recover();
            } else {
                self.floating = true;
            }
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.unwrapped {
            return;
        }
        self.phase = (self.phase + dt * 0.50) % 1.0;
        if self.coincidence() {
            self.known = true;
        }
    }
    fn meter(&self, field: u32) -> f32 {
        let (deck, wake) = self.signal();
        match field {
            0 => f32::from(self.known) * 0.63 + f32::from(self.unwrapped) * 0.37,
            3 => f32::from(self.unwrapped),
            4 => deck,
            5 => wake,
            7 => self.noise(),
            8 => self.phase,
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 7] {
        [
            self.tray,
            f32::from(self.board),
            f32::from(self.braced),
            f32::from(self.floating),
            f32::from(self.known),
            self.phase,
            f32::from(self.unwrapped),
        ]
    }
    fn read([tray, board, brace, float, found, phase, end]: [f32; 7]) -> Option<Self> {
        let out = Self {
            tray,
            board: slot(board, 3)?,
            braced: flag(brace)?,
            floating: flag(float)?,
            known: flag(found)?,
            phase,
            unwrapped: flag(end)?,
        };
        let evidence =
            (!out.floating || out.known) && (!out.unwrapped || (out.known && out.braced));
        (unit(tray) && unit(phase) && evidence).then_some(out)
    }
}
