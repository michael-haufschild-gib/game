//! The shelter bed has one pair of caster channels across two rooms.
mod motion;
mod record;
mod station;
mod ward;
pub(crate) use station::attach;
use std::cell::RefCell;
use ward::{floor, Ward};
thread_local! {
    static BED: RefCell<Ward> = RefCell::new(Ward::default());
    static DRAFT: RefCell<Option<[Option<f32>; record::N]>> = const { RefCell::new(None) };
}
#[unsafe(no_mangle)]
pub extern "C" fn truckle_reset() {
    BED.replace(Ward::default());
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn truckle_tick(dt: f32) {
    if !(0. ..=0.2).contains(&dt) || dt == 0. { return; }
    let count = (dt * 120.).ceil() as u8;
    BED.with_borrow_mut(|s| {
        for _ in 0..count { s.advance(dt / f32::from(count)); }
    });
}
#[unsafe(no_mangle)]
pub extern "C" fn truckle_read(i: usize) -> f32 {
    BED.with_borrow(|s| match i {
        12 => f32::from(s.event),
        13 => s.revision as f32,
        14 => s.axle(-9.),
        15 => s.axle(-64.),
        16 => s.rail(s.x),
        17 => s.rail(s.x-70.),
        18 => f32::from(s.dock()),
        19 => s.grip.map_or(0., |(kind, _)|f32::from(kind)),
        20 => f32::from(s.moving()),
        _ => record::values(s).get(i).copied().unwrap_or_default(),
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn truckle_floor(offset: f32) -> f32 {
    if !(-185. ..=150.).contains(&offset) { return -1.; }
    floor(offset)
}
#[unsafe(no_mangle)]
pub extern "C" fn truckle_load_begin() {
    DRAFT.replace(Some([None; record::N]));
}
#[unsafe(no_mangle)]
pub extern "C" fn truckle_load_value(index: usize, value: f32) -> u32 {
    DRAFT.with_borrow_mut(|row| {
        if let Some(slot) = row.as_mut().and_then(|a| a.get_mut(index))
            && slot.is_none() && value.is_finite()
        { *slot = Some(value); return 1; }
        *row = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn truckle_load_end(frontier: u32) -> u32 {
    let Some(row) = DRAFT.take() else { return 0 };
    if row.contains(&None) { return 0; }
    let Some(s) = record::read(row.map(Option::unwrap_or_default), frontier) else { return 0 };
    BED.replace(s);
    1
}
