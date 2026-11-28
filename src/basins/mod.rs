//! Local free surfaces. Their mean volumes belong to the authored machines.
//! Reopening a game restores those volumes and starts the ripples at rest.
mod field;
use field::{CELLS, Field};
use std::cell::RefCell;
use std::collections::BTreeMap;

thread_local! {static FIELDS:RefCell<BTreeMap<u32,Box<Field>>>=const{RefCell::new(BTreeMap::new())};}
const VESSELS: u32 = 64 * 8;
#[unsafe(no_mangle)]
pub extern "C" fn basin_reset() {
    FIELDS.with_borrow_mut(BTreeMap::clear);
}
#[unsafe(no_mangle)]
pub extern "C" fn basin_pulse(id: u32, position: f32, volume: f32) {
    if id < VESSELS && position.is_finite() && volume.is_finite() && volume != 0. {
        FIELDS.with_borrow_mut(|all| {
            all.entry(id)
                .or_default()
                .pulse(position, volume.clamp(-8., 8.))
        });
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn basin_step(id: u32, width: f32, depth: f32, dt: f32) {
    if id >= VESSELS
        || !(4.0..=960.).contains(&width)
        || !(0.0..=270.).contains(&depth)
        || !(0.0..=0.1).contains(&dt)
    {
        return;
    }
    FIELDS.with_borrow_mut(|all| {
        if let Some(field) = all.get_mut(&id) {
            field.advance(width, depth, dt);
        }
    });
}
#[unsafe(no_mangle)]
pub extern "C" fn basin_profile(id: u32) -> *const f32 {
    FIELDS.with_borrow(|all| all.get(&id).map_or(std::ptr::null(), |f| f.height.as_ptr()))
}
#[unsafe(no_mangle)]
pub extern "C" fn basin_cells() -> u32 {
    CELLS as u32
}
#[unsafe(no_mangle)]
pub extern "C" fn basin_height(id: u32, i: u32) -> f32 {
    FIELDS.with_borrow(|all| {
        all.get(&id)
            .and_then(|f| f.height.get(i as usize))
            .copied()
            .unwrap_or(0.)
    })
}
