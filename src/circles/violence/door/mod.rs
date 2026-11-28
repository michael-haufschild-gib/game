pub(crate) mod ends;
use super::hardware::{Piece::*, flag, p, span};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;

const EYES: [Point; 2] = [p(448.0, 352.0), p(546.0, 345.0)];
const RESTS: [Point; 2] = [p(652.0, 392.0), p(708.0, 392.0)];
const SHOE: Point = p(604.0, 354.0);

#[derive(Clone)]
pub(super) struct Door {
    bypass: f32,
    water: f32,
    pig: u8,
    pull: f32,
    gap: f32,
    brace: bool,
    boards: [u8; 2],
    sat: bool,
}
impl Default for Door {
    fn default() -> Self {
        Self {
            bypass: 0.0,
            water: 0.03,
            pig: 1,
            pull: 0.0,
            gap: 0.0,
            brace: false,
            boards: [0; 2],
            sat: false,
        }
    }
}
impl Door {
    fn brace_end(&self, free: bool) -> Prop {
        let head = if self.brace { SHOE } else { p(587., 389.) };
        let mut brace = Brace.at(head, self.brace, free);
        brace.angle = if self.brace {
            63.0_f32.atan2(-32.)
        } else {
            26.0_f32.atan2(-66.)
        };
        brace
    }
    fn upper(&self) -> f32 {
        (self.water * 1.17 + f32::from(self.pig == 1) - 0.9).clamp(-0.9, 0.0)
    }
    fn passage(&self) -> bool {
        self.brace && self.gap > 0.77 && self.upper() > -0.04
    }
    fn ready(&self) -> bool {
        self.passage() && !self.boards.contains(&0)
    }
    fn board(&self, n: usize) -> Point {
        self.boards[n]
            .checked_sub(1)
            .map_or(p(439.0 + 47.0 * n as f32, 405.0), |v| RESTS[usize::from(v)])
    }
    fn set_board(&mut self, n: usize, at: Point) {
        let target = nearest(at, &RESTS, 26.0).map_or(0, |v| v as u8 + 1);
        if self.passage() && (target == 0 || self.boards[1 - n] != target) {
            self.boards[n] = target;
        }
    }
}
impl Work<9> for Door {
    const COUNT: u32 = 15;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.sat;
        let metal = self
            .pig
            .checked_sub(1)
            .map_or(p(365.0, 402.0), |n| EYES[usize::from(n)]);
        Some(match id {
            0 => Bypass.at(p(324.0 + 74.0 * self.bypass, 377.0), false, free),
            1 => Pig.at(metal, self.pig == 2, free),
            2 => SillRope.at(p(518.0, 343.0 + 62.0 * self.pull), self.gap > 0.77, free),
            3 => self.brace_end(free),
            4 | 5 => {
                let n = (id - 4) as usize;
                let mut board = Board.at(self.board(n), self.boards[n] != 0, free && self.passage());
                board.visible = free;
                board
            }
            6 => Sill.at(p(680.0, 370.0), self.ready(), free && self.ready()),
            7 | 8 => Mortise.at(EYES[(id - 7) as usize], false, false),
            9 => Mortise.at(SHOE, false, false),
            10 | 11 => Trestle.at(RESTS[(id - 10) as usize], false, false),
            12 => Curtain.at(p(565.0, 406.0 - 75.0 * self.gap), false, false),
            13 => Shutter.at(p(446.0, 283.0 - 26.0 * self.upper()), false, false),
            14 => Feeder.at(p(371.0, 387.0 - 42.0 * self.water), false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 2 => Handle::Rail,
            1 | 3..=5 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 1 {
            self.pig = 0;
        }
        if id == 3 {
            self.brace = false;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.bypass = span(at.x, 324.0, 398.0),
            2 => self.pull = span(at.y, 343.0, 405.0),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        match id {
            1 => self.pig = nearest(at, &EYES, 29.0).map_or(0, |n| n as u8 + 1),
            3 => self.brace = at.distance(SHOE) < 26.0 && self.gap > 0.77 && self.upper() > -0.04,
            4 | 5 => self.set_board((id - 4) as usize, at),
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 6 {
            self.sat = true;
            ends::release_pair();
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.sat {
            return;
        }
        let head = (1.0 - self.water).max(0.0);
        let inflow = self.bypass * 0.61 * head.sqrt();
        self.water = (self.water + inflow * dt).clamp(0.0, 1.0);
        let tension = (0.77 * f32::from(self.pig == 2) + 0.51 * self.pull - 0.76).max(0.0);
        let equilibrium = if self.brace {
            1.0
        } else {
            (tension * 2.0).clamp(0.0, 1.0)
        };
        self.gap += (equilibrium - self.gap) * (dt * 2.8).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => self.boards.iter().filter(|v| **v != 0).count() as f32 * 0.5,
            1 => self.water,
            2 => self.bypass,
            3 => f32::from(self.sat),
            4 => self.upper(),
            5 => self.gap,
            6 => self.bypass * (1.0 - self.water).max(0.0).sqrt(),
            7 => self.pull,
            8 => f32::from(self.brace),
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 9] {
        [
            self.bypass,
            self.water,
            f32::from(self.pig),
            self.pull,
            self.gap,
            f32::from(self.brace),
            f32::from(self.boards[0]),
            f32::from(self.boards[1]),
            f32::from(self.sat),
        ]
    }
    fn read([bypass, water, pig, pull, gap, brace, a, b, end]: [f32; 9]) -> Option<Self> {
        let out = Self {
            bypass,
            water,
            pig: slot(pig, 2)?,
            pull,
            gap,
            brace: flag(brace)?,
            boards: [slot(a, 2)?, slot(b, 2)?],
            sat: flag(end)?,
        };
        ([bypass, water, pull, gap].into_iter().all(unit)
            && (a == 0.0 || a != b)
            && (!out.sat || out.ready()))
        .then_some(out)
    }
}
