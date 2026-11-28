//! A damp rag-paper pull takes pigment only where it crosses the loaded nip.
//! Each strip retains the moisture and cross-grain slip at the time of contact.
pub(super) const ROWS: usize = 12;
pub(super) const COLS: usize = 32;
pub(super) const GRAIN: f32 = 0.68;
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Paper {
    pub(super) water: [f32; ROWS],
    pub(super) pigment: [f32; ROWS],
    pub(super) drift: [f32; ROWS],
    pub(super) edge: f32,
}
impl Paper {
    pub(super) const fn blank() -> Self {
        Self {
            water: [0.; ROWS],
            pigment: [0.; ROWS],
            drift: [0.; ROWS],
            edge: 0.,
        }
    }
    pub(super) fn wick(&mut self, dt: f32) {
        let old = self.water;
        let k = (42. * dt).min(0.48);
        for (i, wet) in self.water.iter_mut().enumerate() {
            let left = i.checked_sub(1).map_or(1., |n| old[n]);
            let right = *old.get(i + 1).unwrap_or(&old[i]);
            *wet = (old[i] + k * (left + right - 2. * old[i])).clamp(0., 1.);
        }
    }
    pub(super) fn pull(&mut self, to: f32, yaw: f32) {
        let end = to.clamp(self.edge, 1.);
        for i in 0..ROWS {
            let entry = i as f32 / ROWS as f32;
            let width = 1. / ROWS as f32;
            let travel = ((end.min(entry + width) - self.edge.max(entry)) / width).clamp(0., 1.);
            self.pigment[i] =
                (self.pigment[i] + travel * (0.1 + 0.9 * self.water[i].sqrt())).min(1.);
            self.drift[i] =
                (self.drift[i] + travel * ((yaw - GRAIN).abs() * 1.65).clamp(0., 1.)).min(1.);
        }
        self.edge = end;
    }
    pub(super) fn grain(self, x: usize, y: usize, marks: u8) -> f32 {
        if y >= ROWS || x >= COLS {
            return 0.;
        }
        let across = (COLS - 1 - x) as f32;
        let spread = self.drift[y] * 16.;
        let source = |shift: f32| impression(across - shift, y as f32, marks);
        let mut weight = 0.;
        for k in 0..9 {
            weight += source(spread * (k as f32 / 8. - 0.5));
        }
        self.pigment[y] * weight / 9.
    }
    pub(super) fn reading(self, marks: u8) -> u8 {
        if self.edge < 1. || marks != 3 {
            return 0;
        }
        let dry = self.pigment[3..9].iter().any(|&p| p < 0.53);
        if dry {
            return 1;
        }
        let shoulder = self.grain(24, 5, marks).min(self.grain(12, 5, marks));
        let thumb = self.grain(10, 5, marks);
        if shoulder < 0.44 || thumb < 0.35 {
            2
        } else {
            3
        }
    }
    pub(super) fn possible(self, sponge: u8) -> bool {
        let monotone = self.water.windows(2).all(|p| p[0] >= p[1]);
        let wet = sponge == 2 || self.water.iter().all(|&v| v == 0.);
        let transferred = (0..ROWS).all(|i| {
            let fraction = (self.edge * ROWS as f32 - i as f32).clamp(0., 1.);
            let tint = self.pigment[i];
            tint >= fraction * 0.1 - 0.00002
                && tint <= fraction + 0.00002
                && self.drift[i] <= fraction + 0.00002
        });
        monotone && wet && transferred
    }
}
fn ridge(x: f32, center: f32) -> f32 {
    (1. - (x - center).abs() * 0.76).max(0.)
}
fn corner(x: f32, y: f32, at: f32) -> f32 {
    if !(2. ..=9.).contains(&y) {
        return 0.;
    }
    let toe = (1. - (y - 8.).abs()).max(0.) * (1. - (x - (at + 3.)).abs() / 4.).clamp(0., 1.);
    ridge(x, at).max(toe)
}
fn impression(x: f32, y: f32, marks: u8) -> f32 {
    let thin = if marks & 1 != 0 { corner(x, y, 7.) } else { 0. };
    if marks & 2 == 0 {
        return thin;
    }
    let thumb = if (4. ..=7.).contains(&y) {
        0.82 * ridge(x, 21.)
    } else {
        0.
    };
    thin.max(corner(x, y, 19.)).max(thumb)
}
