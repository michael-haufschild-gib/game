//! A working service side of the keeper and the daylight side of the press.
mod fittings;
pub(crate) mod floors;
mod paper;
mod record;
mod room;
use crate::{core::props::Point, physics::traverse::actor_get};
use paper::Paper;
pub use record::{daylight_load_begin, daylight_load_end, daylight_load_value, daylight_saved};
pub(crate) use room::attach;
use std::cell::Cell;

#[derive(Clone, Copy)]
struct Passage {
    side: u8,
    paper: Paper,
    // Bit 0 wet failure, 1 self-bearing proof, 2 irreversible cold room seen.
    visits: u8,
    comb: bool,
    before_comb: Option<bool>,
    cold: bool,
    seated: bool,
    hand: Option<Point>,
    absorbed: f32,
    kitchen: f32,
    hand_light: f32,
    morning: f32,
    drop: f32,
}
impl Passage {
    const fn new() -> Self {
        Self {
            side: 0,
            paper: Paper::damp(),
            visits: 0,
            comb: false,
            before_comb: None,
            cold: false,
            seated: false,
            hand: None,
            absorbed: 0.,
            kitchen: 0.,
            hand_light: 0.,
            morning: 0.,
            drop: 0.,
        }
    }
}
thread_local! {static STATE:Cell<Passage>=const{Cell::new(Passage::new())};}
fn update(f: impl FnOnce(&mut Passage)) {
    let mut s = STATE.get();
    f(&mut s);
    STATE.set(s);
}
pub(crate) fn current_side() -> u32 {
    STATE.get().side.into()
}
// The unseated wet margin stands between the mirror and the wax shoe.
pub(crate) fn bearing_flux(total: f32, seated: bool) -> f32 {
    if seated || !STATE.get().comb {
        total
    } else {
        total * 0.245
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn daylight_reset() {
    record::clear();
    STATE.set(Passage::new());
}

#[unsafe(no_mangle)]
pub extern "C" fn daylight_get(i: u32) -> f32 {
    let s = STATE.get();
    match i {
        0 => s.side.into(),
        1 => s.paper.wet,
        2 => s.paper.bend,
        3 => s.absorbed,
        4 => s.kitchen,
        5 => s.seated.into(),
        6 => s.cold.into(),
        7 => s.visits.into(),
        8 => s.paper.bears().into(),
        9 => s.drop,
        10 => s.hand.is_some().into(),
        11 => s.comb.into(),
        12 => s.morning,
        13 => parallax(actor_get(0) - 62. * 960.),
        14 => s.hand_light,
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_hand_light(level: f32) {
    if (0. ..=1.).contains(&level) {
        update(|s| s.hand_light = if s.cold { 0. } else { level });
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_point(i: u32, axis: u32) -> f32 {
    let s = STATE.get();
    let p = s
        .paper
        .point(i.min(8) as f32 / 8., s.hand, s.seated && !s.cold);
    if axis == 0 { p.x } else { p.y }
}
fn parallax(x: f32) -> f32 {
    ((x - 465.) * 0.22).clamp(-34., 34.)
}
fn mark_sight(scene: u32, x: f32, s: &mut Passage) {
    if s.cold && s.side == 62 && scene == 62 && parallax(x).abs() < 4.8 {
        s.visits |= 4;
    }
}
fn past(s: &mut Passage) {
    if !s.cold {
        s.cold = true;
        s.drop = 1.;
        s.seated = true;
        s.kitchen = 0.;
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_recover(frontier: u32) {
    crate::core::world::WORLD.with_borrow(|w| {
        if let Some(m) = w.retained(61) {
            room::capture(m, 0.);
        }
    });
    if frontier > 61 {
        update(past);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn daylight_sync(scene: u32, cold: u32) {
    let x = actor_get(0) - scene as f32 * 960.;
    update(|s| {
        if cold == 1 {
            past(s);
        }
        if s.side != 0 && (u32::from(s.side) != scene || !(185. ..=793.).contains(&x)) {
            s.side = 0;
            s.hand = None;
        }
        mark_sight(scene, x, s);
    });
}
fn seen_at(scene: u32, door: Point) -> bool {
    let feet = Point::new(actor_get(0) - scene as f32 * 960., actor_get(1));
    (feet.x - door.x).abs() <= 55. && (feet.y - 423.).abs() < 10.
}
