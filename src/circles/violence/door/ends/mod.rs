//! The verified placement on the two original trestles remains part of the
//! door checkpoint. This separate record follows the actual timber afterwards.
mod contact;
use crate::core::props::Point;
use std::cell::Cell;

#[derive(Clone, Copy)]
struct Girl {
    boot: Point,
    palm: Point,
}

thread_local! {
    static PHASE: Cell<u8> = const { Cell::new(0) };
    static RELEASED: Cell<bool> = const { Cell::new(false) };
    static GIRL: Cell<Option<Girl>> = const { Cell::new(None) };
}

/// 0 original trestles, 1 written board with Mara, 2 written on roller,
/// 3 bare with Mara, 4 two on roller, 5 pair with girl, 6 pair with Mara
/// on east bank, 7 on far sill, 8 taken along the road, 9 on printer's bench.
#[unsafe(no_mangle)]
pub extern "C" fn boardends_state() -> u32 { PHASE.get().into() }

pub(crate) fn bench_lacks_pair() -> bool { RELEASED.get() && PHASE.get() != 9 }

pub(super) fn release_pair() { RELEASED.set(true); }

#[unsafe(no_mangle)]
pub extern "C" fn boardends_restore(phase: i32, turns: u32, released: u32) -> u32 {
    let (legacy, permitted) = match turns {
        0 => (0, 0..=4),
        1 => (4, 4..=6),
        2 => (6, 5..=7),
        3 => (7, 7..=9),
        _ => return 0,
    };
    let value = if phase == -1 { legacy } else { phase };
    if released > 1 || (value > 0 && released == 0) || !permitted.contains(&value) {
        return 0;
    }
    PHASE.set(value as u8);
    RELEASED.set(released == 1 && (phase >= 0 || value > 0));
    GIRL.set(None);
    1
}

/// Supply both the banked foot and the wrist actually drawn for this touch.
/// Each attempted transition consumes the sample, including a missed grasp.
#[unsafe(no_mangle)]
pub extern "C" fn boardends_girl(foot_x: f32, foot_y: f32, hand_x: f32, hand_y: f32) {
    let girl = Girl { boot: Point::new(foot_x, foot_y), palm: Point::new(hand_x, hand_y) };
    GIRL.set((girl.boot.valid() && girl.palm.valid()).then_some(girl));
}

#[unsafe(no_mangle)]
pub extern "C" fn boardends_move(to: u32, hand_x: f32, hand_y: f32) -> u32 {
    let girl = GIRL.take();
    let Ok(to) = u8::try_from(to) else { return 0 };
    let palm = Point::new(hand_x, hand_y);
    if !contact::admitted(PHASE.get(), to, palm, girl) { return 0; }
    RELEASED.set(true);
    PHASE.set(to);
    1
}
