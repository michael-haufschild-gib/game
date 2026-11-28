use crate::core::props::{Point, Prop};

#[repr(u16)]
#[derive(Clone, Copy)]
pub(super) enum Material {
    Vane = 33,
    Kerchief,
    Sail,
    Cart,
    Baffle,
    Horn,
    Ribbon,
    Gauze,
    SheetLine,
    Cleat,
    Chest,
    Bellows,
    Valve,
    Drum,
    Score,
}

pub(super) fn item(material: Material, at: Point, active: bool, usable: bool) -> Prop {
    Prop::material(material as u16, at, active, usable)
}

pub(super) const fn xy(x: f32, y: f32) -> Point {
    Point::new(x, y)
}

pub(super) fn rail(value: f32, start: f32, end: f32) -> f32 {
    ((value - start) / (end - start)).clamp(0.0, 1.0)
}

pub(super) fn bit(value: f32) -> Option<bool> {
    crate::core::checkpoint::bit(value).then_some(value == 1.0)
}
