use super::street::Street;
use crate::core::checkpoint::{slot, unit};

pub(super) const WIDTH: usize = 26;
fn bit(mask: u8, n: usize) -> bool {
    mask & (1 << n) != 0
}
impl Street {
    pub(super) fn fields(self) -> [f32; WIDTH] {
        [
            self.fold[0],
            self.fold[1],
            self.marks.into(),
            self.walks[0],
            self.walks[1],
            self.paired.into(),
            self.support,
            self.peel,
            self.buckle,
            self.offset[0],
            self.offset[1],
            self.joined.into(),
            self.route.into(),
            self.carried.into(),
            self.posts.into(),
            self.day.into(),
            self.clipped.into(),
            self.resolved.into(),
            self.bales,
            self.certificates.into(),
            self.lines.into(),
            self.cells[0].into(),
            self.cells[1].into(),
            self.trial.into(),
            self.sealed.into(),
            self.outward.into(),
        ]
    }
    pub(super) fn decode(v: [f32; WIDTH], frontier: u32) -> Option<Self> {
        if !v.into_iter().all(f32::is_finite) {
            return None;
        }
        let s = Self {
            fold: [v[0], v[1]],
            marks: slot(v[2], 3)?,
            walks: [v[3], v[4]],
            paired: slot(v[5], 1)? == 1,
            support: v[6],
            peel: v[7],
            buckle: v[8],
            offset: [v[9], v[10]],
            joined: slot(v[11], 1)? == 1,
            route: slot(v[12], 2)?,
            carried: slot(v[13], 1)? == 1,
            posts: slot(v[14], 3)?,
            day: slot(v[15], 7)?,
            clipped: slot(v[16], 1)? == 1,
            resolved: slot(v[17], 1)? == 1,
            bales: v[18],
            certificates: slot(v[19], 1)? == 1,
            lines: slot(v[20], 3)?,
            cells: [slot(v[21], 3)?, slot(v[22], 3)?],
            trial: slot(v[23], 3)?,
            sealed: slot(v[24], 1)? == 1,
            outward: slot(v[25], 1)?,
            ..Self::new()
        };
        (s.door_valid(frontier) && s.bill_valid(frontier) && s.type_valid(frontier)).then_some(s)
    }
    fn door_valid(self, frontier: u32) -> bool {
        if frontier < 53 {
            return self.fields() == Self::new().fields();
        }
        let visits = frontier >= 54 || (self.fold[1] == 1. && !bit(self.marks, 1));
        let walks = (0..2).all(|i| {
            unit(self.fold[i]) && unit(self.walks[i]) && (bit(self.marks, i) || self.walks[i] == 0.)
        });
        visits && walks && (!self.paired || frontier >= 55)
    }
    fn bill_valid(self, frontier: u32) -> bool {
        let fit = (self.offset == [0.; 2] || self.peel == 1.)
            && (745. ..=870.).contains(&self.support)
            && self.offset.into_iter().all(|x| x.abs() <= 24.);
        let travel = [self.peel, self.buckle, self.bales].into_iter().all(unit);
        let received = self.marks == 3 && self.paired;
        let repaired = !self.joined
            || (received
                && self.peel == 1.
                && self
                    .offset
                    .into_iter()
                    .zip(super::street::SHIFTS)
                    .all(|(x, t)| (x - t).abs() < 2.5));
        let moved = self.peel > 0. || self.buckle > 0. || self.support != 757.;
        let travelled = self.walks.into_iter().all(|w| w >= 0.999)
            || self.route == 1 && (self.carried || self.posts != 0);
        let authority = !moved || received && travelled && frontier >= 55;
        fit && travel && repaired && authority && self.issued_valid()
    }
    fn issued_valid(self) -> bool {
        let done = match self.route {
            0 => {
                self.posts == 0
                    && !self.carried
                    && !self.resolved
                    && !self.clipped
                    && self.bales == 0.
            }
            1 => {
                !self.clipped
                    && (self.resolved == (self.posts == 3))
                    && (!self.resolved || !self.carried)
                    && match self.posts {
                        1 => self.carried && self.outward == 1,
                        2 => self.carried && self.outward == 0,
                        _ => true,
                    }
            }
            _ => {
                self.posts == 0
                    && !self.carried
                    && (!self.resolved || self.clipped && self.day == 4)
            }
        };
        done && self.day > 0 && (self.route == 0 || self.joined)
    }
    fn type_valid(self, frontier: u32) -> bool {
        let proof = self.lines != 0 || self.cells != [0; 2] || self.trial != 0;
        if self.certificates && frontier < 56 {
            return false;
        }
        if proof && (!self.resolved || !self.certificates || frontier < 60) {
            return false;
        }
        let mask = self.cells.into_iter().enumerate().fold(0, |n, (i, t)| {
            n | if matches!(t, 1 | 2) { 1 << i } else { 0 }
        });
        (self.trial == 0 || self.trial == mask && self.lines == 3)
            && (self.sealed == (self.trial == 3))
    }
}
