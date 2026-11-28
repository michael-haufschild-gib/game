use super::field::{CELLS, COLS};
use crate::core::world::WORLD;
use std::cell::RefCell;
pub(super) const BULK: u32 = 256;
const PRINT: usize = CELLS + COLS;
thread_local! {static PICTURE:RefCell<[f32;PRINT]>=const{RefCell::new([0.;PRINT])};}

/// Signed horizontal airspeed at a point in the nave, in stage units/s.
#[unsafe(no_mangle)]
pub extern "C" fn chapel_crosswind(x: f32, y: f32) -> f32 {
    WORLD.with_borrow(|rooms| rooms.retained(36).map_or(0.0, |room| {
        super::ducts::at(x, y, room.meter(2), room.meter(12))
    }))
}

/// A retained snapshot of the chapel, without selecting it or advancing time.
/// 18×10 concentration samples followed by 18 upstream ray transmissions.
/// Rebind JavaScript's view if Wasm memory grows.
#[unsafe(no_mangle)]
pub extern "C" fn chapel_air() -> *const f32 {
    WORLD.with_borrow(|rooms| {
        let Some(chapel) = rooms.retained(36) else {
            return std::ptr::null();
        };
        PICTURE.with_borrow_mut(|sheet| {
            for (i, sample) in sheet.iter_mut().enumerate() {
                *sample = chapel.meter(BULK + i as u32);
            }
            sheet.as_ptr()
        })
    })
}
