use super::ice::{M, flag, item, xy};
use crate::core::checkpoint::unit;
use crate::core::props::Prop;

#[derive(Clone, Copy, Default)]
pub(super) struct Lift {
    pub(super) lamp: bool,
    pub(super) height: f32,
}

impl Lift {
    pub(super) fn hook(self, locked: bool) -> Prop {
        item(
            M::PromptHook,
            xy(492., 363. - 136. * self.height),
            self.lamp,
            !locked && self.low(),
        )
    }
    pub(super) fn fall(self, locked: bool) -> Prop {
        item(
            M::LampFall,
            xy(743., 329. + self.height * 68.),
            true,
            !locked,
        )
    }
    pub(super) fn haul(&mut self, y: f32) {
        self.height = ((y - 329.) / 68.).clamp(0., 1.);
    }
    pub(super) fn hang(&mut self) {
        if self.low() {
            self.lamp = !self.lamp;
        }
    }
    fn low(self) -> bool {
        self.height < 0.065
    }
    pub(super) fn captured(self) -> f32 {
        if !self.lamp {
            return 0.;
        }
        // Overlap of the lamp's circular window and the fixed collimator.
        let d = ((1. - self.height) * 136. / 18.).clamp(0., 1.);
        (2. / std::f32::consts::PI) * (d.acos() - d * (1. - d * d).sqrt())
    }
    pub(super) fn read(lamp: f32, height: f32) -> Option<Self> {
        unit(height).then_some(Self {
            lamp: flag(lamp)?,
            height,
        })
    }
}
