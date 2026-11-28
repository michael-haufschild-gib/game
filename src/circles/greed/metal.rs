use crate::core::props::{Point, Prop};

#[derive(Clone, Copy)]
#[repr(u16)]
pub(super) enum Metal {
    Pan = 300,
    Tare,
    Box,
    Bowls,
    Receipt,
    Casting,
    Iron,
    Rack,
    Vessel,
    Beam,
    Cabinet,
    Fulcrum,
    Shoe,
    Counterpoise,
    SmallRope,
    TicketRope,
    Tail,
    Crank,
    Cage,
    Mirror,
    Lip,
    Pivot,
    Token,
    Sling,
    Shackle,
    Lamp,
    Trolley,
    Chock,
    Counterweight,
    Lever,
    Proof,
    HeelLoop,
    FarLeaf,
    WheelBoss,
}

pub(super) const fn xy(x: f32, y: f32) -> Point {
    Point::new(x, y)
}

pub(super) fn prop(kind: Metal, at: Point, angle: f32, active: bool, grasp: bool) -> Prop {
    let mut item = Prop::material(kind as u16, at, active, grasp);
    item.angle = angle;
    item
}

pub(super) fn frac(x: f32, lo: f32, hi: f32) -> f32 {
    ((x - lo) / (hi - lo)).clamp(0.0, 1.0)
}

pub(super) fn flag(x: f32) -> Option<bool> {
    crate::core::checkpoint::bit(x).then_some(x == 1.0)
}

pub(super) fn near(at: Point, x: f32, y: f32, radius: f32) -> bool {
    at.distance(xy(x, y)) < radius
}
