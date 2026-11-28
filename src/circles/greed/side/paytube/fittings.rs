use super::office::Office;
use super::race::{DRAWER, FEED, HOME, PAID, REJECT};
use crate::core::props::{Handle, Point, Prop};
pub(super) const PILOT: Point = Point::new(101., 342.);
pub(super) const CANDLE: Point = Point::new(128., 342.);
pub(super) const LAMP_BAYS: [Point; 4] = [
    CANDLE,
    PILOT,
    Point::new(172., 359.),
    Point::new(203., 371.),
];
pub(super) const PALM: Point = Point::new(213., 360.);
pub(super) const CRADLE: Point = Point::new(97., 381.);
pub(super) const FELTS: [Point; 4] = [
    Point::new(48., 363.),
    Point::new(18., 370.),
    Point::new(83., 362.),
    Point::new(10., 400.),
];
pub(super) fn items(scene: usize) -> &'static [u16] {
    match scene {
        25 => &[2700, 2701, 2702, 2713],
        26 => &[
            2700, 2701, 2703, 2704, 2705, 2706, 2707, 2708, 2709, 2710, 2711,
        ],
        29 => &[2712, 2714],
        _ => &[],
    }
}
pub(super) fn belt(r: Office) -> Point {
    let u = r.unbuckled;
    let load = (1. - u) * (6.3 + r.metal * 3.9);
    Point::new(
        768. - 1.30 * (4.2 + load * 0.29 + 21. * u),
        423. + 1.30 * (-21. + load * 0.882 - 5. * u),
    )
}
fn place(k: u16, r: Office) -> Point {
    match k {
        2702 => FEED,
        2703 => FELTS[usize::from(r.pad)],
        2704 => CRADLE,
        2705 => FELTS[1],
        2706 => FELTS[2],
        2707 => FELTS[3],
        2708 => Point::new(PALM.x, PALM.y + 8. * (r.departing / 0.22).min(1.)),
        2709 => LAMP_BAYS[usize::from(r.lamp_bay)],
        2710 if r.hood => LAMP_BAYS[usize::from(r.lamp_bay)],
        2710 => Point::new(178., 349.),
        2711 => PILOT,
        2712 => Point::new(725. + r.downstream * 29., 387. - r.downstream * 8.),
        2713 => belt(r),
        2714 => Point::new(705., 383.),
        _ => Point::new(714., 382.),
    }
}
fn piece(scene: usize, k: u16, r: Office) -> Prop {
    let i = usize::from(k - 2700);
    let p = r.rounds[i];
    let offset = if scene == 26 { 960. } else { 0. };
    let at = p.location(i);
    let here = at.x >= offset && at.x < offset + 960.;
    let free = r.opened && r.ending == 0 && matches!(p.state, HOME | DRAWER | REJECT);
    let mut obj = Prop::material(
        k,
        Point::new(at.x - offset, at.y),
        p.wood != 0,
        free && here,
    );
    obj.visible = here && p.state != PAID && (k != 2701 || r.ending == 0);
    obj.handle = free.then_some(Handle::Loose);
    obj.angle = p.s / 5.5;
    obj
}
pub(super) fn prop(scene: usize, k: u16, r: Office) -> Prop {
    if k <= 2701 {
        return piece(scene, k, r);
    }
    let mut p = Prop::material(k, place(k, r), false, false);
    let h = match k {
        2703 => Some(Handle::Loose),
        2708 | 2713 => Some(Handle::Touch),
        2709 | 2710 if r.account => Some(Handle::Loose),
        2712 if r.landing && r.ending == 1 => Some(Handle::Touch),
        2714 if r.ending == 1 && !r.lit => Some(Handle::Loose),
        2712 if r.landing => Some(Handle::Rail),
        _ => None,
    };
    p.visible = match k {
        2712 => r.landing,
        2714 => r.landing && r.ending == 1 && !r.lit,
        2709 | 2710 => r.ending != 2,
        _ => true,
    };
    if k == 2710 && r.hood {
        p.visible = false;
    }
    p.handle = h;
    let return_lamp = r.ending == 1 && matches!(k, 2709 | 2710);
    let available = matches!(k, 2708 | 2712..=2714) || r.ending == 0 || return_lamp;
    p.interactive = p.visible && h.is_some() && available && (r.opened || k == 2713);
    p
}
