//! The reinstated row has a tread on two rebates. Its free end is lifted by
//! hand or return rope; only the folded prop on the east bank can take its load.
use std::cell::RefCell;
mod players;
mod timber;
use players::Row;
use timber::Timber;

thread_local! {static TREAD: RefCell<Timber> = const { RefCell::new(Timber::shut()) };}

thread_local! {static PLAYERS: RefCell<Row> = const { RefCell::new(Row::still()) };}

pub(crate) fn tread(wx: f32, feet: f32) -> Option<(f32, f32, f32, f32)> {
    const LEFT: f32 = 6. * 960. + 744.;
    const RIGHT: f32 = 6. * 960. + 810.;
    if !(LEFT..RIGHT).contains(&wx) {
        return None;
    }
    let top = 423. - (wx - LEFT) * 14. / 66.;
    (feet <= top + 7. && TREAD.with_borrow(|b| b.borne())).then_some((LEFT, RIGHT, 423., 409.))
}

/// Recover from the performed book first, then add only physically possible
/// movement in its current beat. The book is authoritative for settled cues.
#[unsafe(no_mangle)]
pub extern "C" fn orchestra_restore(beat: u32, lift: f32, speed: f32, shelf: f32) {
    TREAD.replace(Timber::recover(beat.min(4), lift, speed, shelf));
    PLAYERS.replace(Row::still());
}

/// target < 0 releases Mara's hand. The girl braces only on reaching the notch.
#[unsafe(no_mangle)]
pub extern "C" fn orchestra_step(dt: f32, target: f32, brace: u32) {
    if !dt.is_finite() || !target.is_finite() {
        return;
    }
    let elapsed = dt.clamp(0., 0.1);
    PLAYERS.with_borrow_mut(|row| row.advance(elapsed));
    TREAD.with_borrow_mut(|b| b.advance(elapsed, target.clamp(-1., 1.), brace == 1));
}

/// 0 lift, 1 angular speed, 2 wedged, 3 extension of paper shelf,
/// 4-5 toe coordinates, 6 seated on both rebates, 7-24 fold heights, 25-42 paper lean.
#[unsafe(no_mangle)]
pub extern "C" fn orchestra_get(field: u32) -> f32 {
    if (25..43).contains(&field) {
        return PLAYERS.with_borrow(|row| row.turn((field - 25) as usize));
    }
    TREAD.with_borrow(|b| b.field(field))
}

/// Upper deck under this traveller, or -1 if their feet are on the lower level.
#[unsafe(no_mangle)]
pub extern "C" fn orchestra_floor(world_x: f32, feet: f32) -> f32 {
    tread(world_x, feet).map_or(-1., |(left, right, a, b)| {
        a + (b - a) * (world_x - left) / (right - left)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn orchestra_touch(index: u32, force: f32) {
    if force.is_finite() && TREAD.with_borrow(|b| b.field(3) > 0.7) {
        PLAYERS.with_borrow_mut(|r| r.touch(index as usize, force.clamp(-1., 1.)));
    }
}
