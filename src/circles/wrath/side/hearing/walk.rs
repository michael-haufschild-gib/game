use super::{boat::BASE, rig::Rig, sight};
use crate::circles::wrath::side::hearing::feet;
use crate::physics::traverse::{actor_get, guide_get};
const CLOCK: f32 = 1. / 120.;
pub(super) const LOWER_STAND: f32 = 1045.;
fn towpath(s: Rig, finish: f32) -> [f32; 3] {
    let deck = s.hull.x;
    match (s.phase, s.route) {
        (1 | 6, _) => [LOWER_STAND, 762., 944.],
        (2, _) => [deck + 15., 762., 944.],
        (3 | 4, 1) => [deck + 15., 762., 944.],
        (3 | 4, 2) => [LOWER_STAND, deck - 19., deck + 15.],
        (5, 1) => [finish, 762., 944.],
        (5, 2) => [finish, deck - 19., deck + 15.],
        _ => [feet::x(0), 762., 944.],
    }
}
fn ready(s: Rig) -> bool {
    if s.route == 1 {
        return feet::at(0, s.hull.x + 15., true)
            && feet::at(1, 762., false)
            && feet::at(2, 944., false);
    }
    feet::at(0, LOWER_STAND, false)
        && feet::at(1, s.hull.x - 19., true)
        && feet::at(2, s.hull.x + 15., true)
}
fn advance_cast(mut s: Rig, finish: f32) -> Rig {
    if s.phase == 4
        && s.board_touches()
        && ((s.route == 1 && s.chair > 0.68) || (s.route == 2 && s.chair < 0.32))
    {
        s.phase = 6;
    }
    if s.phase == 6
        && feet::at(0, LOWER_STAND, false)
        && feet::at(1, 762., false)
        && feet::at(2, 944., false)
    {
        s.phase = 1;
        s.route = 0;
    }
    if s.phase == 1 && s.board_touches() && s.candidate() != 0 && feet::at(0, LOWER_STAND, false) {
        s.route = s.candidate();
        s.phase = 2;
    }
    if s.phase == 2 && feet::at(0, s.hull.x + 15., true) {
        s.phase = 3;
    }
    if s.phase == 3 && ready(s) {
        s.phase = 4;
    }
    if s.phase == 5 && feet::at(0, finish, false) {
        s.handed = true;
    }
    s
}
fn keel_load(s: Rig) -> (f32, f32) {
    let (mut load, mut moment) = feet::weight(s.hull.x);
    for (get, weight) in [
        (actor_get as extern "C" fn(u32) -> f32, 0.82),
        (guide_get, 0.97),
    ] {
        if get(11) == 31. {
            load += weight;
            moment += weight * (get(0) - BASE - s.hull.x).clamp(-43., 43.);
        }
    }
    if s.cargo == 2 {
        load += 1.52;
        moment += 32.;
    }
    (load, moment)
}
pub(super) fn can_hear(s: Rig) -> bool {
    if s.phase != 4 || s.board > 0.24 || s.hull.vx.abs() > 12. || !ready(s) {
        return false;
    }
    sight::audience(s.hull, s.route, s.chair)
        .into_iter()
        .all(|n| n > 0.49)
}
pub(super) fn tick(mut s: Rig, seconds: f32, finish: f32, requested: f32) -> Rig {
    let (load, moment) = keel_load(s);
    let fast = matches!(s.phase, 2 | 3 | 6)
        || (s.phase == 4 && s.board > 0.24 && (s.hull.x - super::boat::LOWER).abs() < 3.5);
    let order = if fast { 1. } else { requested };
    let mut remaining = seconds.clamp(0., 0.1);
    while remaining > 0. {
        let dt = CLOCK.min(remaining);
        s.hull.tick(dt, order, load, moment);
        super::water::step(s.hull, dt);
        remaining -= dt;
    }
    super::RIVER.set(s);
    feet::advance(seconds, towpath(s, finish));
    advance_cast(s, finish)
}
