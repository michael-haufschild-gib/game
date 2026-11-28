use super::load::Wood;
use crate::core::props::{Handle, Point, Prop};
pub(super) const NOOSE: u16 = 1500;
pub(super) const WEST: u16 = 1501;
pub(super) const EAST: u16 = 1502;
pub(super) const LINEN: u16 = 1503;
pub(super) const CUFF: u16 = 1504;
pub(super) const BEARING: u16 = 1505;
pub(super) const WRIST: u16 = 1506;
pub(super) const PEGS: [Point; 2] = [Point::new(141., 391.), Point::new(248., 391.)];
pub(super) const fn cast(scene: usize) -> &'static [u16] {
    match scene {
        42 => &[NOOSE, WEST, EAST],
        43 => &[LINEN, CUFF],
        48 => &[BEARING, WRIST],
        _ => &[],
    }
}
fn noose(side: u8) -> Point {
    side.checked_sub(1)
        .map_or(Point::new(277., 398.), |i| PEGS[usize::from(i)])
}
pub(super) fn piece(k: u16, w: Wood) -> Prop {
    let (at, on, free, handle) = match k {
        NOOSE => (noose(w.snare), w.snare != 0, w.hold == 0, Handle::Loose),
        WEST | EAST => (
            PEGS[usize::from(k - WEST)],
            w.hold == 1 + (k - WEST) as u8,
            false,
            Handle::Touch,
        ),
        LINEN => (
            Point::new(w.band(), 386.),
            w.registered(),
            !w.sight,
            Handle::Rail,
        ),
        CUFF => (
            Point::new(w.band(), 349.),
            w.sight,
            w.registered() && !w.sight,
            Handle::Touch,
        ),
        BEARING => (
            Point::new(w.pivot, 404.),
            w.ready(),
            w.landed == 0,
            Handle::Rail,
        ),
        _ => (
            Point::new(if w.choice == 1 { 809. } else { 897. }, 371.),
            w.landed > 0,
            w.landed == 0 && w.choice != 0,
            Handle::Touch,
        ),
    };
    let mut p = Prop::material(k, at, on, free);
    p.handle = Some(handle);
    p
}
pub(super) fn shift(w: &mut Wood, k: u16, x: f32) {
    match k {
        LINEN => w.hem = ((x - 100.) / 128.).clamp(0., 1.),
        BEARING => w.pivot = x.clamp(802., 910.),
        _ => {}
    }
}
