mod play;
mod race;
mod record;
mod delivery;
use super::kitchen::{Kitchen, scalar};
use crate::core::checkpoint::{slot, unit};
use crate::core::props::{Point, Prop};
use crate::core::rig::{Grip, Travel, nearest};

pub(super) const PEGS: [Point; 2] = [Point::new(444.0, 297.0), Point::new(559.0, 299.0)];
const BASKETS: [Point; 2] = [Point::new(287.0, 343.0), Point::new(355.0, 345.0)];
const SACKS: [Point; 3] = [
    Point::new(294.0, 400.0),
    Point::new(377.0, 405.0),
    Point::new(680.0, 403.0),
];
const FEEDER: Point = Point::new(377.0, 276.0);
const SAMPLE: Point = Point::new(484.0, 405.0);
const TEST_RESTS: [Point; 3] = [
    Point::new(450., 380.), Point::new(484., 367.), Point::new(518., 380.),
];
const MASSES: [f32; 3] = [1.0, 0.30, 1.6];
const DENSITIES: [f32; 3] = [1.13, 0.55, 2.15];
const WICKING: [f32; 3] = [0.72, 0.38, 1.05];

pub(super) struct Breadline {
    baskets: [u8; 2],
    sacks: [u8; 3],
    bypass: f32,
    captured: f32,
    balance: Travel,
    running: bool,
    stamped: bool,
    read: bool,
    sample: u8,
    sample_y: f32,
    wet_mark: f32,
    pocket: u8,
    delivery: delivery::Delivery,
    race: race::Race,
}

impl Default for Breadline {
    fn default() -> Self {
        Self {
            baskets: [0; 2],
            sacks: [0; 3],
            bypass: 1.0,
            captured: 0.0,
            balance: Travel::default(),
            running: false,
            stamped: false,
            read: false,
            sample: 0,
            sample_y: 0.5,
            wet_mark: 0.,
            pocket: 0,
            delivery: delivery::Delivery::default(),
            race: race::Race::steady(1.),
        }
    }
}

impl Breadline {
    fn pinch(&mut self, index: u8) {
        self.sample = index + 1;
        self.sample_y = 0.4;
        self.wet_mark = 0.;
    }

    fn soak(&mut self, dt: f32) {
        if let Some(index) = self.sample.checked_sub(1).map(usize::from) {
            self.sample_y = (self.sample_y + dt * (DENSITIES[index] - 1.)).clamp(0., 1.);
            self.wet_mark = (self.wet_mark + dt * WICKING[index]).min(1.);
        }
    }

    fn basket(&self, i: usize, hand: &Grip) -> Point {
        if let Some(p) = hand.at(i as u32) { return p; }
        let Some(peg) = self.baskets[i].checked_sub(1) else {
            return BASKETS[i];
        };
        let mut p = PEGS[usize::from(peg)];
        p.y += if peg == 1 {
            36.0 * self.balance.position
        } else {
            26.0
        };
        p
    }

    fn sack(&self, i: usize, hand: &Grip) -> Point {
        if let Some(p) = hand.at(i as u32 + 2) { return p; }
        match self.sacks[i] {
            1 => FEEDER,
            2 | 3 => {
                let p = self.basket(usize::from(self.sacks[i] - 2), hand);
                Point::new(p.x, p.y - 19.0)
            }
            4 => TEST_RESTS[i],
            _ => SACKS[i],
        }
    }

    fn knot(&self, id: u32, hand: &Grip) -> Point {
        let at = self.sack(id as usize - 6, hand);
        Point::new(at.x + 19.0, at.y + 16.0)
    }

    fn bypass(&self, g: &Grip) -> f32 {
        g.at(5)
            .map_or(self.bypass, |p| ((392.0 - p.y) / 67.0).clamp(0.0, 1.0))
    }

    fn load(&self, g: &Grip) -> f32 {
        let Some(i) = self.baskets.iter().position(|p| *p == 2) else {
            return 0.0;
        };
        if g.at(i as u32).is_some() {
            return 0.0;
        }
        self.sacks
            .iter()
            .enumerate()
            .filter(|(k, p)| **p == i as u8 + 2 && g.at(*k as u32 + 2).is_none())
            .map(|(k, _)| if k == 0 { MASSES[k] * (1. - 0.94 * self.delivery.filled) } else { MASSES[k] })
            .sum()
    }

    fn right_mark(&self) -> bool {
        self.baskets[1] == 2
            && self.sacks[0] == 3
            && self.captured > 0.66
            && (self.balance.position - 0.60).abs() < 0.045
            && self.bypass < 0.12
            && self.race.value(3) < 0.045
    }

    fn place_sack(&mut self, k: usize, point: Point) {
        if point.distance(SAMPLE) <= 29.0 {
            self.pinch(k as u8);
            self.sacks[k] = 4;
            if k == 1 { self.running = false; }
            return;
        }
        let rest = Grip::default();
        let slots = [FEEDER, self.basket(0, &rest), self.basket(1, &rest)];
        let dest = nearest(point, &slots, 28.0).map_or(0, |n| n as u8 + 1);
        if dest > 0
            && self
                .sacks
                .iter()
                .enumerate()
                .any(|(i, other)| i != k && *other == dest)
        {
            return;
        }
        self.sacks[k] = dest;
        if k == 1 && dest != 1 {
            self.running = false;
        }
    }
}

fn stacked(slots: &[u8]) -> bool {
    slots
        .iter()
        .enumerate()
        .any(|(i, slot)| (1..=3).contains(slot) && slots[..i].contains(slot))
}
