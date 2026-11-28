use super::{Frame, WELLS};

pub(super) struct Flows {
    pub(super) supply: f32,
    pub(super) intake: [f32; 2],
    pub(super) drain: [f32; 2],
}

impl Frame {
    pub(super) fn hydraulics(&self) -> Flows {
        let supply = if self.read {
            0.0
        } else {
            self.opening * self.header().sqrt()
        };
        let intake = WELLS.map(|x| {
            let overlap = (1.0 - (self.spout - x).abs() / 36.0).max(0.0);
            0.63 * supply * overlap
        });
        let drain = self.fill.map(|level| {
            if self.read {
                0.0
            } else {
                level.sqrt() * (0.035 + 0.61 * (1.0 - self.opening))
            }
        });
        Flows {
            supply,
            intake,
            drain,
        }
    }
}
