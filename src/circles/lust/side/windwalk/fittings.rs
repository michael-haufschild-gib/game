use super::{EXPOSED, WORKS, preview, wing};
use crate::core::props::{Handle, Point, Prop};

pub(super) const REEF: u16 = 1600;
pub(super) const PAIL: u16 = 1601;
pub(super) const STIRRUP: u16 = 1602;
pub(super) const SPLICE: u16 = 1603;
pub(super) const BLOCK: u16 = 1604;
pub(super) const RETURN: u16 = 1605;
const fn xy(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
pub(super) const STIRRUP_AT: Point = xy(151., 314.);
pub(super) const PAIL_EYE: Point = xy(253., 355.);
pub(super) fn cast(scene: usize) -> &'static [u16] {
    match scene {
        10 => &[REEF],
        11 => &[REEF, PAIL, STIRRUP, SPLICE, BLOCK],
        13 => &[RETURN],
        _ => &[],
    }
}
pub(super) fn shape(kind: u16, scene: usize) -> Prop {
    let w = WORKS.get();
    let reef = wing().reef;
    let east = scene == 11;
    let home = if east { xy(112., 282.) } else { xy(826., 288.) };
    let ready = EXPOSED.get();
    let (at, handle, active, live) = match kind {
        REEF => (
            xy(home.x, home.y + reef * 61.),
            Handle::Rail,
            reef > 0.8,
            true,
        ),
        PAIL => (
            xy(282., 335. + 50. * preview(PAIL, 0.)),
            Handle::Rail,
            w.witnesses & 1 != 0,
            ready && w.branch == 0,
        ),
        STIRRUP => (
            STIRRUP_AT,
            Handle::Touch,
            w.branch == 1,
            ready && w.branch == 0,
        ),
        BLOCK => (PAIL_EYE, Handle::Touch, w.branch == 2, false),
        SPLICE => (
            splice_at(w.branch),
            Handle::Loose,
            w.branch != 0,
            ready && w.witnesses == 3 && w.branch == 0,
        ),
        _ => (
            xy(172. + 75. * preview(RETURN, w.stroke), 364.),
            Handle::Rail,
            w.stroke >= 0.99,
            w.branch != 0,
        ),
    };
    let mut p = Prop::material(kind, at, active, live);
    p.visible = kind != RETURN || w.branch != 0;
    p.handle = Some(handle);
    p
}
fn splice_at(choice: u8) -> Point {
    match choice {
        1 => STIRRUP_AT,
        2 => PAIL_EYE,
        _ => xy(206., 330.),
    }
}
