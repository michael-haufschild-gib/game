use super::record::Room;
use crate::core::props::{Handle, Point, Prop};
pub(super) const DESK: Point = Point::new(896., 436.);
pub(super) const CLEAT: Point = Point::new(873., 417.);
pub(super) const BRACKET: Point = Point::new(813., 348.);
pub(super) const STUD_HOOK: Point = Point::new(794., 326.);
pub(super) const STOOL_HOME: Point = Point::new(888., 399.);
pub(super) const STOOL_BAY: Point = Point::new(929., 456.);
const UPPER: [u16; 18] = [
    2100, 2101, 2103, 2104, 2105, 2106, 2107, 2108, 2109, 2110, 2111, 2112, 2113, 2114, 2115, 2117,
    2118, 2119,
];
pub(super) fn cast(scene: usize) -> &'static [u16] {
    match scene {
        24 => &UPPER,
        25 => &[2102],
        26 => &[2116],
        _ => &[],
    }
}
fn point(k: u16, r: Room) -> Point {
    let b = r.bench;
    let c = r.ferry;
    match k {
        2100 if b.credit => DESK,
        2100 => Point::new(936., 445.),
        2101 => Point::new(764., 305. + 64. * b.chain),
        2102 => Point::new(32., 410. + 34. * b.falling * b.falling),
        2103 if b.shoe => CLEAT,
        2103 => Point::new(842., 375.),
        2104 => CLEAT,
        2105 => Point::new(847. + 44. * b.turn, 363.),
        2106 => Point::new(b.seat_x() - 14., b.seat_y() - 13.),
        2107 | 2108 => {
            let i = usize::from(k == 2108);
            Point::new(
                b.seat_x() + [-12., 13.][i],
                b.seat_y() - 18. - (1. - b.pegs[i]) * 18.,
            )
        }
        2109 => {
            let x = 856. + 49. * b.slide;
            Point::new(x, 338. + (x - 807.) * 0.93)
        }
        2110 if b.stud => BRACKET,
        2110 => STUD_HOOK,
        2111 => DESK,
        2112 => Point::new(862., 394.),
        2113 => BRACKET,
        2114 => Point::new(b.seat_x() + c.slip, b.seat_y()),
        2115 => c.palm(b),
        2116 => Point::new(156., 337.),
        2118 if b.stool => Point::new(STOOL_BAY.x + c.slip, STOOL_BAY.y),
        2118 => STOOL_HOME,
        2119 => STOOL_BAY,
        _ => Point::new(865., 415.),
    }
}
fn enabled(k: u16, r: Room) -> Option<Handle> {
    let b = r.bench;
    if r.ferry.ending > 0 {
        return (k == 2116).then_some(Handle::Touch);
    }
    if r.ferry.busy() {
        return None;
    }
    if k == 2118 && b.credit {
        return Some(Handle::Loose);
    }
    if k == 2112 && b.credit && b.stool {
        return Some(Handle::Touch);
    }
    if b.tag {
        return rebuild(k, b);
    }
    witness(k, b)
}
fn witness(k: u16, b: super::bench::Bench) -> Option<Handle> {
    match k {
        2100 if !b.credit => Some(Handle::Loose),
        2101 if !b.shoe => Some(Handle::Rail),
        2102 if b.falling == 1. && !b.blank => Some(Handle::Touch),
        2103 => Some(Handle::Loose),
        2105 if b.shoe => Some(Handle::Rail),
        2106 if b.broadside() => Some(Handle::Touch),
        _ => None,
    }
}
fn rebuild(k: u16, b: super::bench::Bench) -> Option<Handle> {
    match k {
        2107 | 2108 if b.slide.abs() < 0.25 => Some(Handle::Rail),
        2109 if !b.stud => Some(Handle::Rail),
        2110 => Some(Handle::Loose),
        2112 => Some(Handle::Touch),
        _ => None,
    }
}
pub(super) fn fitting(k: u16, r: Room) -> Prop {
    let handle = enabled(k, r);
    let mut p = Prop::material(k, point(k, r), false, handle.is_some());
    p.handle = handle;
    p.visible = match k {
        2102 => r.bench.falling > 0.,
        2106 => r.bench.broadside(),
        2116 => r.ferry.ending > 0,
        _ => true,
    };
    p.angle = if k == 2114 { r.ferry.angle } else { 0. };
    p
}
