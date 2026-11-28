use super::course::{Course, WIDTH};
use crate::core::checkpoint::{slot, unit};

impl Course {
    pub(super) fn fields(self) -> [f32; WIDTH] {
        [
            self.shoe,
            self.tilt,
            self.spin,
            self.place.into(),
            self.fed.into(),
            self.cups.into(),
            self.path,
            self.speed,
            self.twist,
            self.proof.into(),
            self.rack,
            self.screen,
            self.ending.into(),
            self.dinner,
            self.bite,
        ]
    }
    pub(super) fn read(self, i: usize) -> f32 {
        match i {
            15 => self.lit().into(),
            16 => self.matched().into(),
            17 => self.course().into(),
            _ => self.fields().get(i).copied().unwrap_or_default(),
        }
    }
    pub(super) fn restore(f: [f32; WIDTH], frontier: u32) -> Option<Self> {
        let [
            shoe,
            tilt,
            spin,
            place,
            fed,
            cups,
            path,
            speed,
            twist,
            proof,
            rack,
            screen,
            ending,
            dinner,
            bite,
        ] = f;
        let c = Self {
            shoe,
            tilt,
            spin,
            place: slot(place, 9)?,
            fed: slot(fed, 1)? != 0,
            cups: slot(cups, 1)? != 0,
            path,
            speed,
            twist,
            proof: slot(proof, 1)? != 0,
            rack,
            screen,
            ending: slot(ending, 2)?,
            dinner,
            bite,
        };
        let mechanical = [shoe, path, twist, rack, screen, dinner, bite]
            .into_iter()
            .all(unit)
            && (-0.3..=0.3).contains(&tilt)
            && spin.abs() < 3.
            && (0. ..=2.).contains(&speed);
        (mechanical && c.placement_valid() && c.evidence_valid(frontier)).then_some(c)
    }
    fn placement_valid(self) -> bool {
        match self.place {
            0 => self.path == 0. && self.speed == 0. && self.bite == 0. && !self.fed,
            1 => self.path == 0. && self.speed == 0.,
            2 => self.path < 1. && self.bite == 1.,
            6 => self.path == 1. && self.speed == 0. && !self.fed,
            8 | 9 => self.bite == 1.,
            _ => self.path == 1. && self.speed == 0. && self.bite == 1.,
        }
    }
    fn evidence_valid(self, frontier: u32) -> bool {
        if frontier < 19 {
            return self.fields() == Self::initial().fields();
        }
        if frontier < 20 && (self.proof || matches!(self.place, 4 | 5 | 7 | 8)) {
            return false;
        }
        if self.proof && !(self.fed && self.matched()) {
            return false;
        }
        if !self.cups && self.screen > 0.34 {
            return false;
        }
        if !self.proof && (self.rack != 0. || self.screen != 0.) {
            return false;
        }
        if self.ending == 0 {
            return self.dinner == 0.;
        }
        self.lit() == self.ending && self.cups
    }
}
