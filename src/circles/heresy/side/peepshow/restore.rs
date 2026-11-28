use super::{BOX, BoxState, HAND, OLD, SECOND};
use crate::core::checkpoint::slot;

#[unsafe(no_mangle)]
pub extern "C" fn peep_reset() {
    BOX.set(BoxState::default());
    HAND.set(None);
}

#[unsafe(no_mangle)]
pub extern "C" fn peep_saved(field: u32) -> f32 {
    let s = BOX.get();
    match field {
        0 => s.rest,
        1 => f32::from(s.free),
        2 => f32::from(s.seen),
        3 => f32::from(s.trial),
        _ => 0.,
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn peep_restore(rest: f32, free: f32, seen: f32, trial: f32, frontier: u32) -> u32 {
    let (Some(seen), Some(trial)) = (slot(seen, 2), slot(trial, 4)) else {
        return 0;
    };
    if !(OLD..=SECOND).contains(&rest)
        || !crate::core::checkpoint::bit(free)
        || (trial > 0 && seen != 2)
    {
        return 0;
    }
    if frontier < 40 && (seen > 0 || trial > 0 || free != 0. || rest != OLD) {
        return 0;
    }
    let active = if (1..4).contains(&trial) { 0 } else { trial };
    BOX.set(BoxState {
        rest,
        free: free == 1.,
        seen,
        trial: active,
        ..BoxState::default()
    });
    HAND.set(None);
    1
}
