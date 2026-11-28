use crate::core::checkpoint::unit;

// The cut sack fills one lined measure. Its retaining tongue clears when full.
// The carrier coasts from rest down 34 units over a run of 356 units.
// travel is elapsed rolling time / time to the receiving stop. Position is
// quadratic, integrating constant acceleration on this fixed grade.
#[derive(Default)]
pub(super) struct Delivery {
    pub(super) filled: f32,
    travel: f32,
}

impl Delivery {
    pub(super) fn tick(&mut self, dt: f32) {
        let remaining = (1. - self.filled) / 1.4;
        self.filled = (self.filled + dt * 1.4).min(1.);
        let rolling = (dt - remaining).max(0.);
        self.travel = (self.travel + rolling / 4.2).min(1.);
    }

    pub(super) fn position(&self) -> f32 { self.travel * self.travel }
    pub(super) fn clock(&self) -> f32 { self.travel }

    pub(super) fn restore(filled: f32, travel: f32, stamped: bool) -> Option<Self> {
        (unit(filled) && unit(travel) && (stamped || filled == 0.) && (travel == 0. || filled == 1.))
            .then_some(Self { filled, travel })
    }
}
