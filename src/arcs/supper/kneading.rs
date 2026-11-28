use crate::core::checkpoint::unit;

const START: f32 = 158.;
const RUN: f32 = 87.;

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Board {
    pub(super) pin: f32,
    pub(super) left: f32,
    pub(super) right: f32,
}

impl Board {
    pub(super) const EMPTY: Self = Self {
        pin: 0.,
        left: 0.,
        right: 0.,
    };

    pub(super) fn x(self) -> f32 {
        START + self.pin * RUN
    }
    pub(super) fn width(self) -> f32 {
        self.right - self.left
    }
    pub(super) fn remixed(self) -> Self {
        Self {
            pin: self.pin,
            left: self.pin,
            right: self.pin,
        }
    }
    pub(super) fn pass(self, x: f32) -> Self {
        let pin = ((x - START) / RUN).clamp(0., 1.);
        Self {
            pin,
            left: self.left.min(pin),
            right: self.right.max(pin),
        }
    }
    pub(super) fn restore(pin: f32, left: f32, right: f32) -> Option<Self> {
        ([pin, left, right].into_iter().all(unit) && left <= pin && pin <= right).then_some(Self {
            pin,
            left,
            right,
        })
    }
    pub(super) fn inherited(shape: f32) -> Self {
        if shape == 0. {
            return Self::EMPTY;
        }
        // Old records kept the batch and drew the rested pin at x220.
        let pin = (220. - START) / RUN;
        Self {
            pin,
            left: 0.,
            right: if shape == 2. { 0.73 } else { pin },
        }
    }
}
