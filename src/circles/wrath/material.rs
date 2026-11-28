use crate::core::props::{Point, Prop};

#[repr(u16)]
#[derive(Clone, Copy)]
pub(super) enum Fitting {
    Ferry = 400,
    Rudder,
    Painter,
    Bollard,
    Splitter,
    Paddle,
    Wheel,
    Ladder,
    Mask,
    Bead,
    Mooring,
    Tray,
    Plank,
    Pile,
    WitnessBox,
    Sluice,
    WitnessFloat,
    Strop,
    Sheave,
    BellCord,
    GaugeBoard,
    Towel,
    LampHood,
    Rubbing,
}

impl Fitting {
    pub(super) fn at(self, p: Point, active: bool, usable: bool) -> Prop {
        Prop::material(self as u16, p, active, usable)
    }
}

pub(super) const fn xy(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
pub(super) fn span(value: f32, min: f32, max: f32) -> f32 {
    ((value - min) / (max - min)).clamp(0.0, 1.0)
}
pub(super) fn flag(v: f32) -> Option<bool> {
    crate::core::checkpoint::bit(v).then_some(v == 1.0)
}
