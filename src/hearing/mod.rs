//! The released deputation skiff, ink chest, two banks and Ada's own steps.
pub(crate) mod boat;
mod record;
mod rig;
mod sight;
mod station;
mod walk;
mod water;
use crate::{props::Point, traverse::hearing_feet as feet};
pub use record::{hearing_load_begin, hearing_load_end, hearing_load_value, hearing_saved};
use rig::Rig;
pub(crate) use station::attach;
use std::cell::Cell;
pub use water::{hearing_wake, hearing_water};
#[derive(Clone, Copy)]
struct Trial {
    kind: u16,
    at: Point,
}
thread_local! {
    static RIVER:Cell<Rig>=const{Cell::new(Rig::new())};
    static HAND:Cell<Option<Trial>>=const{Cell::new(None)};
}
fn picture() -> Rig {
    let mut s = RIVER.get();
    if let Some(h) = HAND.get() {
        s.set(h.kind, h.at.x, h.at.y);
    }
    s
}
pub(crate) fn deck() -> Option<[f32; 5]> {
    station::deck(RIVER.get())
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_reset() {
    RIVER.set(Rig::new());
    HAND.set(None);
    record::clear();
    water::reset();
    feet::reset();
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_start(x: f32, y: f32, current: f32) -> u32 {
    let mut s = RIVER.get();
    if s.phase != 0
        || !(140. ..=290.).contains(&x)
        || !(165. ..=500.).contains(&y)
        || !current.is_finite()
    {
        return 0;
    }
    s.phase = 1;
    s.hull.flow = current.clamp(0.05, 1.);
    feet::from_wrist(boat::BASE + x, y);
    RIVER.set(s);
    1
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_step(dt: f32, downstream: f32) {
    let s = RIVER.get();
    if s.phase == 0 || !dt.is_finite() || dt <= 0. || !downstream.is_finite() {
        return;
    }
    let shore = 2. * 960. + downstream.clamp(45., 780.);
    let moving = walk::tick(s, dt, shore, picture().warp);
    RIVER.set(moving);
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_person(i: usize, field: u32) -> f32 {
    feet::get(i, field)
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_level(i: usize) -> f32 {
    water::waterline(water::LEFT + i.min(65) as f32 * water::SPACING)
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_read(i: u32) -> f32 {
    let s = picture();
    let h = s.hull;
    match i {
        0 => s.phase.into(),
        1 => s.route.into(),
        2 => s.warp,
        3 => s.tray,
        4 => s.cargo.into(),
        5 => s.chair,
        6 => s.board,
        7 => h.x,
        8 => h.level() + h.sink,
        9 => h.roll,
        10 => h.vx,
        11 => h.sink,
        12 => sight::mask(sight::WEST, sight::OFFICER, h),
        13 => sight::mask(sight::EAST, sight::OFFICER, h),
        14 | 15 if s.route != 0 && matches!(s.phase, 3..=5) => {
            sight::audience(h, s.route, s.chair)[(i - 14) as usize]
        }
        16 => s.board_touches().into(),
        17 => s.caught.into(),
        18 => s.views.into(),
        19 => s.handed.into(),
        20 => h.yaw(),
        21 => walk::can_hear(s).into(),
        22 => s.chute().into(),
        23 => s.candidate().into(),
        _ => 0.,
    }
}
