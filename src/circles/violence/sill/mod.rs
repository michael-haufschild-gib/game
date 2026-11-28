use super::hardware::{Piece::*, flag, p, span};
use crate::core::checkpoint::{slot, unit};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use crate::core::rig::nearest;
mod hydraulics;

const GUIDES: [Point; 2] = [p(492.0, 397.0), p(631.0, 397.0)];

#[derive(Clone)]
pub(super) struct SillWork {
    shoes: [u8; 2],
    water: [f32; 2],
    feed: f32,
    link: f32,
    pull: f32,
    opening: f32,
    crossed: bool,
}
impl Default for SillWork {
    fn default() -> Self {
        Self {
            shoes: [0; 2],
            water: [0.02, 0.03],
            feed: 0.0,
            link: 0.0,
            pull: 0.0,
            opening: 0.0,
            crossed: false,
        }
    }
}
impl SillWork {
    fn rises(&self) -> [f32; 2] {
        let depths = self.depths();
        [0, 1].map(|i| {
            if self.shoes.contains(&(i as u8 + 1)) {
                (depths[i] - 0.12).clamp(0.0, 0.72)
            } else {
                0.0
            }
        })
    }
    fn ready(&self) -> bool {
        let [a, b] = self.rises();
        self.opening > 0.76 && (a - b).abs() < 0.065
    }
}
impl Work<9> for SillWork {
    const COUNT: u32 = 9;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.crossed;
        Some(match id {
            0 | 1 => {
                let n = self.shoes[id as usize];
                let at = n
                    .checked_sub(1)
                    .map_or(p(315.0 + 65.0 * id as f32, 407.0), |v| {
                        let i = usize::from(v);
                        p(GUIDES[i].x, self.float_height(i))
                    });
                Shoe.at(at, n > 0, free)
            }
            2 => Feeder.at(p(343.0, 355.0 + 48.0 * self.feed), false, free),
            3 => Bypass.at(p(552.0, 406.0 - 52.0 * self.link), false, free),
            4 => SillRope.at(p(676.0, 343.0 + 67.0 * self.pull), self.ready(), free),
            5 => Sill.at(p(585.0, 357.0), self.ready(), free && self.ready()),
            6 | 7 => Mortise.at(GUIDES[(id - 6) as usize], false, false),
            8 => Curtain.at(p(562.0, 408.0 - 68.0 * self.opening), false, false),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 => Handle::Loose,
            2..=4 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id < 2 {
            self.shoes[id as usize] = 0;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            2 => self.feed = span(at.y, 355.0, 403.0),
            3 => self.link = span(406.0 - at.y, 0.0, 52.0),
            4 => self.pull = span(at.y, 343.0, 410.0),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id < 2 {
            let slot = nearest(at, &GUIDES, 29.0).map_or(0, |n| n as u8 + 1);
            if slot == 0 || self.shoes[1 - id as usize] != slot {
                self.shoes[id as usize] = slot;
            }
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 5 {
            self.crossed = true;
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.crossed {
            return;
        }
        self.transfer(dt);
        let [left, right] = self.rises();
        let torque = (left - right).abs();
        let net = (left + right) * 0.74 + self.pull * 0.55 - 0.73 - torque * 1.45;
        let equilibrium = (net * 2.8).clamp(0.0, 1.0);
        self.opening += (equilibrium - self.opening) * (dt * 3.7).min(1.0);
    }
    fn meter(&self, field: u32) -> f32 {
        let [a, b] = self.depths();
        match field {
            0 => self.opening,
            1 => (self.water[0] + self.water[1]) / 1.4,
            2 => self.link,
            3 => f32::from(self.crossed),
            4 => a,
            5 => b,
            6 => self.rates().0,
            7 => self.pull,
            8 => self.opening,
            9 => self.waterline(0),
            10 => self.waterline(1),
            11 => self.rates().1,
            12 => self.water[1],
            _ => 0.0,
        }
    }
    fn save(&self) -> [f32; 9] {
        [
            f32::from(self.shoes[0]),
            f32::from(self.shoes[1]),
            self.water[0],
            self.water[1],
            self.feed,
            self.link,
            self.pull,
            self.opening,
            f32::from(self.crossed),
        ]
    }
    fn read([a, b, wa, wb, feed, link, pull, opening, end]: [f32; 9]) -> Option<Self> {
        let out = Self {
            shoes: [slot(a, 2)?, slot(b, 2)?],
            water: [wa, wb],
            feed,
            link,
            pull,
            opening,
            crossed: flag(end)?,
        };
        let volume = wa >= 0.0 && wb >= 0.0 && wa + wb <= 1.4001;
        let guides = out.shoes[0] == 0 || out.shoes[0] != out.shoes[1];
        (volume
            && guides
            && [feed, link, pull, opening].into_iter().all(unit)
            && (!out.crossed || out.ready()))
        .then_some(out)
    }
}
