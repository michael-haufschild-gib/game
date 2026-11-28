use super::{bench::Bench, roll::Crossing};
use crate::core::checkpoint::{slot, unit};
pub(super) const WIDTH: usize = 23;
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Room {
    pub(super) bench: Bench,
    pub(super) ferry: Crossing,
}
impl Room {
    pub(super) const fn first() -> Self {
        Self {
            bench: Bench::first(),
            ferry: Crossing::waiting(),
        }
    }
    pub(super) fn fields(self) -> [f32; WIDTH] {
        let b = self.bench;
        let c = self.ferry;
        [
            b.chain,
            b.axle,
            b.velocity,
            b.credit.into(),
            b.falling,
            b.blank.into(),
            b.shoe.into(),
            b.turn,
            b.tag.into(),
            b.pegs[0],
            b.pegs[1],
            b.slide,
            b.stud.into(),
            c.trial,
            c.angle,
            c.rate,
            c.slip,
            c.slide_speed,
            c.peak.into(),
            c.missed.into(),
            c.ending.into(),
            c.laundry,
            b.stool.into(),
        ]
    }
    pub(super) fn value(self, i: usize) -> f32 {
        let b = self.bench;
        let c = self.ferry;
        match i {
            21 => c.sit(),
            22 => c.walk(),
            23 => b.seat_x() + if b.stool { 0. } else { c.slip },
            24 => b.seat_y(),
            25 => c.position(b).x,
            26 => c.position(b).y,
            27 => c.friend(b).x,
            28 => c.friend(b).y,
            29 => c.palm(b).x,
            30 => c.palm(b).y,
            31 => b.fitting().into(),
            32 => b.broadside().into(),
            33 => c.returned(b).into(),
            34 => c.laundry,
            35 => b.stool.into(),
            _ => self.fields().get(i).copied().unwrap_or_default(),
        }
    }
    pub(super) fn restore(f: [f32; WIDTH], frontier: u32) -> Option<Self> {
        let b = Bench {
            chain: f[0],
            axle: f[1],
            velocity: f[2],
            credit: bit(f[3])?,
            falling: f[4],
            blank: bit(f[5])?,
            shoe: bit(f[6])?,
            turn: f[7],
            tag: bit(f[8])?,
            pegs: [f[9], f[10]],
            slide: f[11],
            stud: bit(f[12])?,
            stool: bit(f[22])?,
        };
        let c = Crossing {
            trial: f[13],
            angle: f[14],
            rate: f[15],
            slip: f[16],
            slide_speed: f[17],
            peak: bit(f[18])?,
            missed: bit(f[19])?,
            ending: slot(f[20], 2)?,
            laundry: f[21],
        };
        let r = Self { bench: b, ferry: c };
        (b.valid() && c.valid(b) && r.reachable(frontier)).then_some(r)
    }
    fn reachable(self, frontier: u32) -> bool {
        if frontier < 24 {
            return self == Self::first();
        }
        frontier >= 25 || !self.bench.blank
    }
}
fn bit(n: f32) -> Option<bool> {
    slot(n, 1).map(|x| x == 1)
}
impl Bench {
    fn valid(self) -> bool {
        let mechanical = [
            self.chain,
            self.axle,
            self.falling,
            self.turn,
            self.pegs[0],
            self.pegs[1],
        ]
        .into_iter()
        .all(unit)
            && self.velocity.abs() <= 4.
            && self.slide.abs() <= 1.;
        let paper = (!self.blank || self.falling == 1.) && (self.credit || self.falling == 0.);
        let shaft =
            (!self.shoe || (self.axle - 0.5).abs() < 0.0851) && (self.shoe || self.turn == 0.);
        let tag =
            (!self.tag || self.broadside() && self.blank) && (!self.stud || self.slide < -0.83);
        let unchanged = self.tag || self.pegs == [1., 1.] && self.slide == 0. && !self.stud;
        mechanical && paper && shaft && tag && unchanged && (!self.stool || self.credit)
    }
}
impl Crossing {
    fn valid(self, b: Bench) -> bool {
        if !unit(self.laundry) || self.laundry > 0. && self.ending != 1 {
            return false;
        }
        if !unit(self.trial) || self.angle.abs() > 0.4 || self.rate.abs() > 2. {
            return false;
        }
        if !(0. ..=18.).contains(&self.slip) || !(-55. ..=30.).contains(&self.slide_speed) {
            return false;
        }
        if self.ending > 0 {
            return self.ending == b.fitting() && self.trial == 1. && self.peak && !self.missed;
        }
        if self.trial == 0. {
            return self
                == Self {
                    missed: self.missed,
                    ..Self::waiting()
                };
        }
        let loaded = self.trial > 0.4 || (!self.peak && !self.missed && self.slip == 0.);
        loaded && (b.tag || b.credit && b.stool) && self.trial < 1.
    }
}
