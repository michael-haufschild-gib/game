use super::{GUIDES, SillWork};

const AREA: [f32; 2] = [0.62, 1.38];
const BED: f32 = 411.;
const DRAFT: f32 = 3.;
const SOLE: f32 = 7.;

impl SillWork {
    pub(super) fn depths(&self) -> [f32; 2] {
        [self.water[0] / AREA[0], self.water[1] / AREA[1]]
    }

    pub(super) fn waterline(&self, i: usize) -> f32 {
        BED - self.depths()[i] * 56.
    }

    pub(super) fn float_height(&self, i: usize) -> f32 {
        (self.waterline(i) + DRAFT - SOLE).clamp(337., GUIDES[i].y)
    }

    pub(super) fn rates(&self) -> (f32, f32) {
        if self.crossed {
            return (0., 0.);
        }
        let [a, b] = self.depths();
        let remaining = (1.4 - self.water[0] - self.water[1]).max(0.);
        let head = 0.45 + remaining / 0.92 - a;
        let supply = if remaining > 4.*f32::EPSILON { 0.71 * self.feed * head.max(0.).sqrt() } else { 0. };
        let delta = a - b;
        (supply, self.link * 0.62 * delta.abs().sqrt() * delta.signum())
    }

    pub(super) fn transfer(&mut self, dt: f32) {
        let [a,b] = self.depths();
        let (supply, link) = self.rates();
        let free = (1.4 - self.water[0] - self.water[1]).max(0.);
        let equal = (a - b).abs() / (1. / AREA[0] + 1. / AREA[1]);
        let flux = (dt * link).clamp(-equal, equal);
        self.water[0] += (dt * supply).min(free) - flux;
        self.water[1] += flux;
    }
}
