use crate::core::props::{Point, Prop};

#[repr(u16)]
#[derive(Clone, Copy)]
pub(super) enum Piece {
    Sling = 600,
    Plank,
    Guy,
    Hawse,
    Trestle,
    Tree,
    Mortise,
    Pig,
    Cast,
    Lamp,
    Canopy,
    Feeder,
    Gutter,
    Bearing,
    Model,
    Shutter,
    Plate,
    Shoe,
    SillRope,
    StandProp,
    Trolley,
    Bight,
    Guide,
    Brace,
    Bypass,
    Curtain,
    Board,
    Sill,
}
impl Piece {
    pub(super) fn at(self, p: Point, active: bool, usable: bool) -> Prop {
        Prop::material(self as u16, p, active, usable)
    }
}
pub(super) const fn p(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
pub(super) fn span(v: f32, a: f32, b: f32) -> f32 {
    ((v - a) / (b - a)).clamp(0.0, 1.0)
}
pub(super) fn flag(v: f32) -> Option<bool> {
    crate::core::checkpoint::bit(v).then_some(v == 1.0)
}
