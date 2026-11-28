use super::street::{ROWS, Street};
use crate::core::props::Point;

pub(super) const PRESENCE_X: f32 = 94.;
pub(super) const FATE_X: f32 = 156.;
impl Street {
    pub(super) fn presence(&mut self, i: usize, p: Point) {
        if !self.certificates || !self.resolved || self.sealed {
            return;
        }
        if p.distance(Point::new(PRESENCE_X, ROWS[i])) < 13. {
            self.lines |= 1 << i;
            if self.cells[i] == 0 {
                self.cells[i] = 2;
            }
            self.say(7);
        } else {
            self.failure = 5;
        }
    }
    pub(super) fn fate(&mut self, sort: u8, p: Point) {
        if !self.certificates || !self.resolved || self.sealed {
            return;
        }
        let Some(i) = ROWS
            .iter()
            .position(|y| p.distance(Point::new(FATE_X, *y)) < 13.)
        else {
            return;
        };
        self.cells[i] = sort;
        self.trial = 0;
        self.say(8);
    }
    pub(super) fn pull_tissue(&mut self) {
        if self.lines != 3 {
            self.failure = 5;
            return;
        }
        self.trial = self.cells.into_iter().enumerate().fold(0, |mask, (i, c)| {
            mask | if matches!(c, 1 | 2) { 1 << i } else { 0 }
        });
        if self.trial == 3 {
            self.sealed = true;
            self.say(9);
        } else {
            self.failure = 6;
        }
    }
}
