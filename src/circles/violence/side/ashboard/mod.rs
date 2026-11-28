//! One relief board moves from the red trestle, through the ash wash, to the crew.
mod board;
mod fittings;
mod path;
mod record;
mod shift;
use board::{Wash, beam};
pub(crate) use fittings::attach;
use path::{ORIGIN, ROOM};
pub use record::{ashboard_load_begin, ashboard_load_end, ashboard_load_value, ashboard_saved};
use shift::Shift;
use std::cell::Cell;

thread_local! {
    static SHIFT:Cell<Shift>=const{Cell::new(Shift::new())};
    static HAND:Cell<Option<(u16,f32)>>=const{Cell::new(None)};
    static REV:Cell<u32>=const{Cell::new(0)};
}

fn changed() {
    REV.set(REV.get().wrapping_add(1));
}
#[unsafe(no_mangle)]
pub extern "C" fn ashboard_revision() -> u32 {
    REV.get()
}

fn posed() -> Shift {
    let mut s = SHIFT.get();
    if let Some((kind, value)) = HAND.get() {
        fittings::set(&mut s, kind, value);
    }
    s
}

fn conditions() -> (bool, Wash) {
    crate::core::world::WORLD.with_borrow(|world| {
        let dry = world
            .retained(42)
            .is_some_and(|s| s.meter(3) > 0. && s.meter(0) > 0.92 && s.meter(4).abs() < 0.12);
        let shed = world.retained(44);
        let m = |i| shed.map_or(0., |s| s.meter(i));
        (
            dry,
            Wash {
                flow: m(6),
                caught: m(7),
                grit: m(5),
                silt: m(8),
                bearing: m(3) > 0.,
                secured: HAND.get().is_none(),
            },
        )
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ashboard_reset() {
    SHIFT.set(Shift::new());
    HAND.set(None);
    record::clear();
    changed();
}

#[unsafe(no_mangle)]
pub extern "C" fn ashboard_step(seconds: f32, actor: f32, front: u32) {
    if !seconds.is_finite() || !actor.is_finite() || seconds <= 0. || front < 42 {
        return;
    }
    let (dry, w) = conditions();
    let before = SHIFT.get();
    let mut s = posed();
    let dt = seconds.min(0.1);
    let steps = (dt * 120.).ceil() as u32;
    for _ in 0..steps {
        s.tick(dt / steps as f32, actor, front.min(63), dry, w);
    }
    s.board.bypass = before.board.bypass;
    s.board.wedge = before.board.wedge;
    if before != s {
        SHIFT.set(s);
        changed();
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn ashboard_floor(world_x: f32) -> f32 {
    if !world_x.is_finite() {
        return 423.;
    }
    path::floor((world_x - ORIGIN).clamp(0., 4. * ROOM - 1.))
}

#[unsafe(no_mangle)]
pub extern "C" fn ashboard_read(field: u32) -> f32 {
    let s = posed();
    let b = s.board;
    match field {
        0 => s.phase.into(),
        1 => ORIGIN + s.x,
        2 => s.pace,
        3 => s.motion,
        4 => b.wedge,
        5 => b.bypass,
        6 => b.angle,
        7 => b.stain,
        8 => b.film,
        9 => b.toe,
        10 => b.attempts.into(),
        11 => s.offer.into(),
        12 => s.testing.into(),
        13..=15 => {
            let at = beam(s.phase, s.x, s.motion, b.angle);
            if field == 13 {
                at[0] + ORIGIN
            } else {
                at[(field - 13) as usize]
            }
        }
        16 => path::floor(s.x),
        17 => s.foot,
        18 => s.lifting.into(),
        19 => conditions().1.level(),
        20 => path::duck(s.x),
        _ => 0.,
    }
}
