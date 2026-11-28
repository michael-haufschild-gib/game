//! The movable fittings in the city archives. Every fitting has a physical
//! coordinate shared by its pointer hit area, hand contact and painted face.
use crate::core::props::{Point, Prop};

#[derive(Clone, Copy)]
#[repr(u16)]
pub(super) enum Material {
    Shutter = 500,
    RimLamp,
    Linen,
    Rocker,
    Chock,
    Relief,
    Vent,
    Tongue,
    Door,
    Hood,
    Card,
    Book,
    Mirror,
    Tear,
    Frame,
    Page,
    Seat,
    Figure,
    Cuff,
    Slit,
    Tap,
    Cock,
    Strip,
    Jar,
    Guide,
    Glass,
    Leaf,
    Carriage,
    Flourish,
    Cue,
    Turner,
    Tab,
    Spring,
    Inspector,
    Cord,
    Stud,
    SightRule,
    SightNotch,
    PaintedNotch,
    BrassPivot,
    CuffPin,
    ClerkSeal,
    MaraTape,
}

pub(super) use Material as M;
pub(super) const fn xy(x: f32, y: f32) -> Point {
    Point::new(x, y)
}

pub(super) fn item(material: M, at: Point, active: bool, interactive: bool) -> Prop {
    Prop::material(material as u16, at, active, interactive)
}

pub(super) fn swung(material: M, at: Point, angle: f32, active: bool, interactive: bool) -> Prop {
    let mut part = item(material, at, active, interactive);
    part.angle = angle;
    part
}

pub(super) fn arm(pivot: Point, radius: f32, angle: f32) -> Point {
    xy(
        pivot.x + radius * angle.cos(),
        pivot.y + radius * angle.sin(),
    )
}

pub(super) fn angle_at(p: Point, hub: Point, low: f32, high: f32) -> f32 {
    (p.y - hub.y).atan2(p.x - hub.x).clamp(low, high)
}

pub(super) fn fraction(value: f32, start: f32, end: f32) -> f32 {
    ((value - start) / (end - start)).clamp(0., 1.)
}

pub(super) fn flag(v: f32) -> Option<bool> {
    crate::core::checkpoint::bit(v).then_some(v == 1.)
}
