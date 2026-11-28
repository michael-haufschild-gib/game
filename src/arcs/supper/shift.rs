use super::kneading::Board;
use super::lading::Carrier;
use crate::core::checkpoint::{slot, unit};

#[derive(Clone, Copy)]
pub(super) struct Shift {
    pub(super) milk: f32,
    pub(super) shape: u8,
    pub(super) heat: f32,
    pub(super) cooked: f32,
    pub(super) spoon: bool,
    pub(super) tasted: u8,
    pub(super) first: u8,
    pub(super) load: Carrier,
    pub(super) served: u8,
    pub(super) rescue: f32,
    pub(super) buckled: bool,
    pub(super) kettle: bool,
    pub(super) board: Board,
}
pub(super) const WIDTH: usize = 20;
impl Shift {
    pub(super) const fn new() -> Self {
        Self {
            milk: 0.12,
            shape: 0,
            heat: 0.15,
            cooked: 0.,
            spoon: false,
            tasted: 0,
            first: 0,
            load: Carrier::new(),
            served: 0,
            rescue: 0.,
            buckled: false,
            kettle: false,
            board: Board::EMPTY,
        }
    }
    pub(super) fn roll(&mut self, board: Board) -> u8 {
        self.board = board;
        if self.milk < 0.46 {
            return 2;
        }
        if self.milk > 0.73 {
            return 3;
        }
        let span = board.width();
        if span < 0.32 {
            return 38;
        }
        let shaped = if span < 0.73 { 1 } else { 2 };
        if self.shape == shaped {
            return 39;
        }
        self.shape = shaped;
        self.cooked = 0.;
        self.spoon = false;
        3 + self.shape
    }
    pub(super) fn cook(&mut self, dt: f32) {
        if !self.kettle || self.tasted == 3 {
            return;
        }
        let speed = if self.shape == 1 { 0.22 } else { 0.34 };
        let simmer = ((self.heat - 0.29) * 2.).clamp(0., 1.);
        self.cooked = (self.cooked + dt * simmer * speed).min(1.);
    }
    pub(super) fn sample(&mut self) -> u8 {
        if !self.kettle {
            return 6;
        }
        if self.cooked < 0.8 {
            return 7;
        }
        if self.heat > 0.85 {
            return 8;
        }
        self.spoon = true;
        9
    }
    pub(super) fn taste(&mut self, person: u8) -> u8 {
        if !self.spoon {
            return 10;
        }
        if self.tasted & person != 0 {
            return 11;
        }
        self.spoon = false;
        if self.first == 0 {
            self.first = person;
        }
        self.tasted |= person;
        if self.tasted == 3 {
            13 + self.first
        } else {
            11 + person
        }
    }
    pub(super) fn records(&self) -> [f32; WIDTH] {
        [
            self.milk,
            self.shape.into(),
            self.heat,
            self.cooked,
            f32::from(self.spoon),
            self.tasted.into(),
            self.first.into(),
            self.load.share,
            f32::from(self.load.lid),
            self.load.rig.into(),
            self.load.eye,
            self.load.travel,
            f32::from(self.load.stalled),
            self.served.into(),
            self.rescue,
            f32::from(self.buckled),
            f32::from(self.kettle),
            self.board.pin,
            self.board.left,
            self.board.right,
        ]
    }
    pub(super) fn restore(v: [f32; WIDTH], frontier: u32) -> Option<Self> {
        let [milk, shape, heat, cooked, spoon, tasted, first] = v[..7].try_into().ok()?;
        let [share, lid, rig, eye, travel, stalled] = v[7..13].try_into().ok()?;
        let [served, rescue, buckled, kettle] = v[13..17].try_into().ok()?;
        if ![milk, heat, cooked, share, eye, travel, rescue]
            .into_iter()
            .all(unit)
        {
            return None;
        }
        let out = Self {
            milk,
            shape: slot(shape, 2)?,
            heat,
            cooked,
            spoon: bit(spoon)?,
            tasted: slot(tasted, 3)?,
            first: slot(first, 2)?,
            load: Carrier {
                share,
                lid: bit(lid)?,
                rig: slot(rig, 2)?,
                eye,
                travel,
                stalled: bit(stalled)?,
            },
            served: slot(served, 2)?,
            rescue,
            buckled: bit(buckled)?,
            kettle: bit(kettle)?,
            board: Board::restore(v[17], v[18], v[19])?,
        };
        out.consistent(frontier).then_some(out)
    }
    fn consistent(&self, frontier: u32) -> bool {
        let worked = self.board.width();
        let rolled = match self.shape {
            1 => (0.32..0.73).contains(&worked),
            2 => worked >= 0.73,
            _ => !(0.46..=0.73).contains(&self.milk) || worked < 0.32,
        };
        rolled
            && (frontier >= 15 || self.board == Board::EMPTY)
            && self.kitchen_facts(frontier)
            && self.delivery_facts(frontier)
            && self.later_work(frontier)
    }
    fn kitchen_facts(&self, frontier: u32) -> bool {
        let baking = frontier >= 15 && (0.46..=0.73).contains(&self.milk) && self.shape > 0;
        let pot = baking && self.kettle && frontier >= 17;
        let eating = pot && self.cooked >= 0.8;
        let tasted = if self.first == 0 {
            self.tasted == 0
        } else {
            self.tasted & self.first != 0 && eating
        };
        (self.milk == Self::new().milk || frontier >= 15)
            && (self.shape == 0 || baking)
            && (!self.kettle || pot)
            && (self.heat == Self::new().heat || frontier >= 17 && baking)
            && (self.cooked == 0. || pot)
            && (!self.spoon || eating && self.tasted != 3)
            && tasted
    }
    fn delivery_facts(&self, frontier: u32) -> bool {
        if self.load == Carrier::new() {
            return self.served == 0;
        }
        if self.tasted != 3 || frontier < 19 {
            return false;
        }
        if self.load.rig == 0 {
            return self.served == 0 && self.load.travel == 0. && !self.load.stalled;
        }
        if frontier < 21 {
            return false;
        }
        let mut trial = Carrier {
            travel: 0.,
            stalled: false,
            ..self.load
        };
        trial.pull(self.load.travel);
        let possible = trial.travel + 0.012 >= self.load.travel;
        let arrived =
            self.load.rig == self.served && self.load.travel >= 0.99 && !self.load.stalled;
        possible && (self.served == 0 || arrived)
    }
    fn later_work(&self, frontier: u32) -> bool {
        if !self.buckled && self.rescue == 0. {
            return true;
        }
        if frontier < 32 {
            return false;
        }
        match self.served {
            1 => !self.buckled,
            2 => self.buckled,
            _ => false,
        }
    }
}
fn bit(f: f32) -> Option<bool> {
    crate::core::checkpoint::bit(f).then_some(f == 1.)
}
