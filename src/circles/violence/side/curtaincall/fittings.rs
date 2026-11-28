use super::{BOARDS, rig::Rig};
use crate::core::props::{Handle, Point, Prop};
pub(super) const STAPLE: Point = Point::new(52., 465.);
pub(super) const BELT: Point = Point::new(166., 426.);
pub(super) const MATE: Point = Point::new(245., 410.);
pub(super) const TOP: Point = Point::new(122., 426.);
pub(super) fn cast(scene: usize) -> &'static [u16] {
    match scene {
        46 => &[2300, 2301],
        47 => &[
            2302, 2303, 2304, 2305, 2306, 2307, 2308, 2309, 2310, 2311, 2312, 2313,
        ],
        48 => &[2314],
        _ => &[],
    }
}
fn handle(k: u16, r: Rig) -> Option<Handle> {
    if k == 2314 && r.ending != 0 && BOARDS.get() {
        return Some(Handle::Touch);
    }
    if r.offered {
        return None;
    }
    if k == 2300 {
        return Some(Handle::Rail);
    }
    if k == 2301 || k == 2302 {
        return Some(Handle::Touch);
    }
    if r.ending != 0 || r.seen != 3 {
        return None;
    }
    match k {
        2303 => Some(Handle::Loose),
        2305 | 2306 if r.stayed && r.cargo.lid == 0. => Some(Handle::Rail),
        2307 if r.stayed && r.cargo.turn < 0.09 && r.cargo.lid == 0. => Some(Handle::Loose),
        2309 if r.stayed && r.cargo.pin && r.cargo.turn < 0.09 => Some(Handle::Loose),
        2310 if r.stayed => Some(Handle::Loose),
        _ => None,
    }
}
fn lid_centre(r: Rig) -> Point {
    let centre = r.cargo.lid;
    let pivot = match r.cargo.bearings() {
        1 => 164.,
        2 => 219.,
        _ => centre,
    };
    let arm = centre - pivot;
    Point::new(pivot + arm * r.tip.cos(), 456. + arm * r.tip.sin())
}
fn position(k: u16, r: Rig) -> Point {
    let c = r.cargo;
    match k {
        2300 => Point::new(725. + 65. * r.reel, 385.),
        2301 => Point::new(842., 382.),
        2302 => Point::new(22., 447.),
        2303 if r.stayed => STAPLE,
        2303 => Point::new(52., 422.),
        2304 => STAPLE,
        2305 => Point::new(85. + 38. * c.handle, 444.),
        2306 => Point::new(82. + 65. * c.purchase, 464.),
        2307 if c.pin => BELT,
        2307 => Point::new(116., 414.),
        2308 => BELT,
        2309 if c.lid > 0. => lid_centre(r),
        2309 => TOP,
        2310 => Point::new(210., 433.),
        2311 => MATE,
        2312 => Point::new(164., 457.),
        2313 => Point::new(219., 457.),
        _ => Point::new(626., 389.),
    }
}
pub(super) fn prop(k: u16, r: Rig) -> Prop {
    let hand = handle(k, r);
    let mut p = Prop::material(k, position(k, r), false, hand.is_some());
    p.handle = hand;
    if k == 2309 && r.cargo.lid > 0. {
        p.angle = r.tip;
    }
    p.visible = match k {
        2314 => r.ending > 0 && BOARDS.get(),
        2307 | 2308 if r.cargo.pin => !r.offered && r.ending == 0,
        2310 | 2311 => !r.offered && r.ending == 0,
        _ => true,
    };
    p
}
