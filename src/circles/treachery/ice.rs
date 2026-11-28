//! Hardware of the ice dock and its small press.
use crate::core::props::{Point, Prop};

#[derive(Clone, Copy)]
#[repr(u16)]
pub(super) enum M {
    Lamp = 800,
    Iris,
    Strip,
    Pin,
    Pane,
    Pendulum,
    Bowl,
    Foot,
    Mirror,
    BellBrake,
    Spoon,
    Cork,
    Weight,
    Shoe,
    Rope,
    Floe,
    Window,
    Batten,
    Spout,
    Frame,
    Cistern,
    Presence,
    Crossing,
    Loss,
    Furniture,
    Account,
    Tissue,
    Edge,
    Proof,
    MirrorCart,
    ProofSpring,
    Keeper,
    Drain,
    Roller,
    Sheet,
    Coupler,
    Gutter,
    Brake,
    Latch,
    Delivery,
    Eye,
    PromptHook,
    LampFall,
}
pub(super) const fn xy(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
pub(super) fn item(m: M, p: Point, active: bool, free: bool) -> Prop {
    Prop::material(m as u16, p, active, free)
}
pub(super) fn tilted(m: M, p: Point, angle: f32, active: bool, free: bool) -> Prop {
    let mut piece = item(m, p, active, free);
    piece.angle = angle;
    piece
}
pub(super) fn flag(v: f32) -> Option<bool> {
    crate::core::checkpoint::bit(v).then_some(v == 1.)
}
pub(super) fn frac(v: f32, a: f32, b: f32) -> f32 {
    ((v - a) / (b - a)).clamp(0., 1.)
}
pub(super) fn arm(p: Point, r: f32, a: f32) -> Point {
    xy(p.x + r * a.cos(), p.y + r * a.sin())
}
