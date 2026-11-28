//! An immersed section transfers water between its footprint and its shoulders.
//! Every signed transfer debits and credits the same shore row.
use super::{CANAL, COLS, Canal, DEPTH, DX, DZ};

impl Canal {
    fn shore_speed(&self, column: usize) -> f32 {
        DEPTH * ((self.u[column + 1] - self.u[column]) / DX
            + (self.v[column + COLS] - self.v[column]) / DZ)
    }

    fn deposit(&mut self, row: usize, x: f32, rise: f32) {
        let cell = ((x - self.origin) / DX - 0.5).clamp(0., (COLS - 1) as f32);
        let left = cell.floor() as usize;
        let right = (left + 1).min(COLS - 1);
        let h = &mut self.height[row * COLS..(row + 1) * COLS];
        h[left] += rise * (1. - cell.fract());
        h[right] += rise * cell.fract();
    }

    fn sweep(&mut self, x: f32, banks: (f32, f32), heave: f32, surge: f32) {
        if !(self.origin..=self.origin + 960.).contains(&x) {
            return;
        }
        let left = (x - 16.).max(banks.0).max(self.origin);
        let right = (x + 16.).min(banks.1).min(self.origin + 960.);
        for (row, weight) in [0.52, 0.33, 0.15].into_iter().enumerate() {
            self.deposit(row, left, weight * (heave - surge));
            self.deposit(row, x, -2. * weight * heave);
            self.deposit(row, right, weight * (heave + surge));
        }
    }
}

/// Screen-down speed of the same front-row interface used to draw the shore.
pub(crate) fn shore_speed(x: f32) -> f32 {
    CANAL.with_borrow(|water| {
        let local = x - water.origin;
        if !(0. ..=960.).contains(&local) {
            return 0.;
        }
        let cell = (local / DX - 0.5).clamp(0., (COLS - 1) as f32);
        let index = cell.floor() as usize;
        let a = water.shore_speed(index);
        let b = water.shore_speed((index + 1).min(COLS - 1));
        a + (b - a) * cell.fract()
    })
}

pub(crate) fn body_displacement(x: f32, banks: (f32, f32), heave: f32, surge: f32) {
    if heave != 0. || surge != 0. {
        CANAL.with_borrow_mut(|water| water.sweep(x, banks, heave, surge));
    }
}
