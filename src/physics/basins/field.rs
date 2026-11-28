//! Linearized shallow water on a closed staggered grid. A face exchanges
//! equal volumes between its adjacent cells, including at a reflecting wall.
pub(super) const CELLS: usize = 17;

#[derive(Default)]
pub(super) struct Field {
    pub(super) height: [f32; CELLS],
    speed: [f32; CELLS - 1],
}
impl Field {
    pub(super) fn pulse(&mut self, u: f32, amount: f32) {
        let center = u.clamp(0., 1.) * (CELLS - 1) as f32;
        let mut bump = [0.; CELLS];
        for (i, value) in bump.iter_mut().enumerate() {
            *value = (1. - (i as f32 - center).abs() / 2.3).max(0.).powi(2);
        }
        let mean = bump.iter().sum::<f32>() / CELLS as f32;
        for (h, weight) in self.height.iter_mut().zip(bump) {
            *h += amount * (weight - mean);
        }
    }
    pub(super) fn advance(&mut self, width: f32, depth: f32, elapsed: f32) {
        if depth <= 0.015 {
            *self = Self::default();
            return;
        }
        let dx = width / (CELLS - 1) as f32;
        let c = (320. * depth).sqrt();
        let steps = (elapsed * c / (dx * 0.62)).ceil().max(1.) as u32;
        let dt = elapsed / steps as f32;
        for _ in 0..steps {
            let attenuation = (-2.6 * dt).exp();
            for (speed, pair) in self.speed.iter_mut().zip(self.height.windows(2)) {
                *speed = (*speed - 320. * dt * (pair[1] - pair[0]) / dx) * attenuation;
            }
            for (i, speed) in self.speed.iter().enumerate() {
                let change = depth * dt * speed / dx;
                self.height[i] -= change;
                self.height[i + 1] += change;
            }
        }
        self.limit(depth);
    }
    fn limit(&mut self, depth: f32) {
        let roundoff = self.height.iter().sum::<f32>() / CELLS as f32;
        for height in &mut self.height {
            *height -= roundoff;
        }
        let peak = self.height.iter().fold(0_f32, |a, b| a.max(b.abs()));
        let limit = (depth * 0.66).min(5.5);
        if peak > limit {
            for h in &mut self.height {
                *h *= limit / peak;
            }
            for v in &mut self.speed {
                *v *= limit / peak;
            }
        }
    }
}
