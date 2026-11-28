use super::{COLS, COUNT, STEP, V, cloth::Pin};

const CHIP: V = V::new(450.0, 277.0);
#[derive(Clone, Copy)]
pub(super) struct Finger {
    pub(super) at: V,
    pressure: f32,
}
impl Finger {
    pub(super) const ABSENT: Self = Self {
        at: CHIP,
        pressure: 0.0,
    };
    pub(super) fn new(at: V, pressure: f32) -> Self {
        if !(at.x.is_finite() && at.y.is_finite() && pressure.is_finite()) {
            return Self::ABSENT;
        }
        let reach = (1.0 - (at - CHIP).square() / 144.0).clamp(0.0, 1.0);
        Self {
            at,
            pressure: pressure.clamp(0.0, 1.0) * reach,
        }
    }
    pub(super) fn engagement(self, support: Pin) -> f32 {
        if support == Pin::Wall {
            self.pressure
        } else {
            0.0
        }
    }
    /// A fingertip hooked in a film of cracked paint gathers nearby yarn
    /// towards the thumb. Its actual contact point is sewn separately.
    pub(super) fn gather(self, rest: V, at: V, load: f32) -> V {
        let radius = rest - CHIP;
        let influence = (1.0 - radius.square() / 690.0).max(0.0).powi(2);
        let goal = self.at + radius * 0.60;
        (goal - at) * (0.15 * load * influence)
    }
}

#[derive(Clone, Copy)]
pub(super) struct Rain {
    x: f32,
    rate: f32,
}
impl Rain {
    pub(super) fn new(x: f32, rate: f32) -> Self {
        if !x.is_finite() || !rate.is_finite() {
            return Self { x: 0.0, rate: 0.0 };
        }
        Self {
            x,
            rate: rate.clamp(0.0, 1.0),
        }
    }
    fn first_lip(self, seam: f32) -> Option<Pin> {
        let x = self.x;
        let left = if (370.0..=447.0).contains(&x) {
            237.0 - (x - 370.0) * (3.0 / 77.0)
        } else if (447.0..=454.0).contains(&x) {
            234.0 + (x - 447.0) * (6.0 / 7.0)
        } else {
            f32::INFINITY
        };
        let right = if (seam..=seam + 65.0).contains(&x) {
            238.0 - (x - seam) * (5.0 / 65.0)
        } else {
            f32::INFINITY
        };
        if left.is_finite() && left <= right {
            Some(Pin::Wall)
        } else if right.is_finite() {
            Some(Pin::Runner)
        } else {
            None
        }
    }
}

pub(super) struct Film {
    pub(super) wet: [f32; COUNT],
    pub(super) inverse: [f32; COUNT],
}
impl Film {
    pub(super) fn clean() -> Self {
        Self {
            wet: [0.0; COUNT],
            inverse: [0.0; COUNT],
        }
    }
    pub(super) fn run(&mut self, pin: Pin, seam: f32, rain: Rain) {
        let previous = self.wet;
        let receives = rain.first_lip(seam) == Some(pin);
        let (x, width, _) = pin.rest_rect();
        let column = ((rain.x - x - pin.shift(seam)) / width) * (COLS - 1) as f32;
        for (i, value) in self.wet.iter_mut().enumerate() {
            let col = i % COLS;
            let source = if receives {
                rain.rate * (1.0 - (col as f32 - column).abs()).max(0.0)
            } else {
                0.0
            };
            let above = if i < COLS { source } else { previous[i - COLS] };
            let left = previous[if col == 0 { i } else { i - 1 }];
            let right = previous[if col + 1 == COLS { i } else { i + 1 }];
            let spread = 0.48 * (left + right - 2.0 * previous[i]);
            *value += STEP * (7.4 * (above - previous[i]) + spread - 0.12 * previous[i]);
            self.inverse[i] = if i < 2 * COLS {
                0.0
            } else {
                1.0 / (1.0 + 2.5 * *value)
            };
        }
    }
}
