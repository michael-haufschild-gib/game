use super::bench::Bench;
use crate::core::props::{Handle, Point, Prop};
const fn p(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
pub(super) const WRISTS: [Point; 2] = [p(891., 299.), p(943., 292.)];
pub(super) const BATH: Point = p(167., 390.);
pub(super) const NIP: Point = p(219., 354.);
pub(super) const RECEIVERS: [Point; 2] = [p(289., 336.), p(191., 330.)];
pub(super) fn stock(scene: usize) -> &'static [u16] {
    match scene {
        52 => &[2400, 2401, 2402],
        53 => &[2403, 2404, 2405, 2406, 2407, 2408, 2409, 2410, 2411],
        55 => &[2412],
        63 => &[2413],
        _ => &[],
    }
}
fn square(s: Bench) -> Point {
    let mut at = s
        .square
        .checked_sub(1)
        .map_or(p(854., 346.), |id| WRISTS[usize::from(id)]);
    if s.striking != 0 {
        let t = s.stroke;
        at.y -= 6. * (t / 0.4).min(1.) * (1. - ((t - 0.82) / 0.18).clamp(0., 1.));
        at.x += 8. * ((t - 0.4) / 0.42).clamp(0., 1.) * (1. - ((t - 0.82) / 0.18).clamp(0., 1.));
    }
    at
}
fn folded(s: Bench) -> Point {
    s.placed
        .checked_sub(1)
        .map_or(p(225., 322.), |id| RECEIVERS[usize::from(id)])
}
fn position(k: u16, s: Bench) -> Point {
    match k {
        2400 => square(s),
        2401 | 2402 => WRISTS[usize::from(k - 2401)],
        2403 => [p(147., 367.), BATH, NIP][usize::from(s.sponge)],
        2404 => BATH,
        2405 => NIP,
        2406 => p(195., 357. + 29. * s.heel),
        2407 => p(228. + 48. * s.paper.edge, 367.),
        2408 => folded(s),
        2409 | 2410 => RECEIVERS[usize::from(k - 2409)],
        2411 => p(
            if s.placed == 1 { 303. } else { 182. },
            if s.placed == 1 { 358. } else { 349. },
        ),
        2412 => p(863., 379.),
        _ => p(if s.destination == 1 { 184. } else { 269. }, 375.),
    }
}
fn handle(k: u16, s: Bench) -> Option<Handle> {
    match k {
        2400 if s.signed != 3 && s.striking == 0 => Some(Handle::Loose),
        2403 if s.signed == 3 && s.destination == 0 => Some(Handle::Loose),
        2406 if s.signed == 3 && s.trial == 0 => Some(Handle::Rail),
        2407 if s.signed == 3 && s.trial == 0 => Some(Handle::Rail),
        2408 if s.trial == 3 && s.destination == 0 => Some(Handle::Loose),
        2411 if s.placed != 0
            && s.destination == 0
            && crate::circles::fraud::side::backcourt::feet::waiting(usize::from(s.placed - 1)) =>
        {
            Some(Handle::Touch)
        }
        2412 if s.destination != 0 && super::clip::arrived() && !s.compared => Some(Handle::Touch),
        2413 if s.destination != 0 => Some(Handle::Touch),
        _ => None,
    }
}
pub(super) fn prop(k: u16, s: Bench) -> Prop {
    let at = position(k, s);
    let hd = handle(k, s);
    let mut prop = Prop::material(k, at, false, hd.is_some());
    prop.handle = hd;
    prop.visible = match k {
        2400 => s.signed != 3,
        2408 => s.trial == 3 && s.destination == 0,
        2411 => s.placed != 0 && s.destination == 0,
        2412 => s.destination != 0 && super::clip::arrived() && !s.compared,
        2413 => s.destination != 0,
        _ => true,
    };
    prop
}
pub(super) fn catch(at: Point, places: &[Point], radius: f32) -> u8 {
    places
        .iter()
        .position(|p| at.distance(*p) <= radius)
        .map_or(0, |i| i as u8 + 1)
}
pub(super) fn lay(s: &mut Bench, k: u16, at: Point) {
    match k {
        2400 => {
            let wrist = catch(at, &WRISTS, 13.);
            if wrist != 0 {
                s.square = wrist;
                if s.signed & wrist == 0 {
                    s.striking = wrist;
                    s.stroke = 0.;
                }
            }
        }
        2403 if at.distance(BATH) <= 13. => {
            s.rinse();
            s.placed = 0;
        }
        2403 if at.distance(NIP) <= 13. && s.sponge != 0 => s.sponge = 2,
        2407 => s.settle(),
        2408 => {
            let tray = catch(at, &RECEIVERS, 15.);
            if tray != 0 {
                s.placed = tray;
            }
        }
        _ => {}
    }
}
