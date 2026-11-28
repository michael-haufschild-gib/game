//! Burning fuel and buoyant hot gas behind a registered stove or kiln aperture.
mod burner;
mod charge;
mod light;
mod parcel;
mod print;

use burner::Fire;
use print::Cell;
use std::cell::RefCell;

const WIDTH: usize = 40;
const HEIGHT: usize = 48;
const CELLS: usize = WIDTH * HEIGHT;
const DT: f32 = 1. / 36.;
const SLOTS: usize = 6;
const IRON: &[u8; CELLS * 5] = include_bytes!("mouths.bin");
struct Bank {
    fires: [Fire; SLOTS],
    scratch: [Cell; CELLS],
}
thread_local! {
    static BANK: RefCell<Bank> = const { RefCell::new(Bank {
        fires: [const { Fire::cold(0,0) }; SLOTS],
        scratch: [Cell::EMPTY; CELLS],
    }) };
}

#[unsafe(no_mangle)]
pub extern "C" fn hearth_width() -> u32 {
    WIDTH as u32
}

#[unsafe(no_mangle)]
pub extern "C" fn hearth_height() -> u32 {
    HEIGHT as u32
}

#[unsafe(no_mangle)]
pub extern "C" fn hearth_reset(slot: u32, seed: u32) {
    BANK.with_borrow_mut(|bank| {
        if let Some(f) = bank.fires.get_mut(slot as usize) {
            f.reset(seed);
        }
    });
}

/// Reset a fire behind its surveyed stove ironwork. The material sees the
/// full gas bed; only the light transmitted through these holes reaches the set.
#[unsafe(no_mangle)]
pub extern "C" fn hearth_install(slot: u32, seed: u32) {
    let (mouths, _) = IRON.as_chunks::<CELLS>();
    if let Some(mouth) = mouths.get(slot as usize) {
        BANK.with_borrow_mut(|bank| bank.fires[slot as usize].install(seed, mouth));
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn hearth_step(slot: u32, dt: f32, feed: f32, draft: f32) {
    if !dt.is_finite() || dt <= 0. || !feed.is_finite() || !draft.is_finite() {
        return;
    }
    BANK.with_borrow_mut(|bank| {
        if let Some(f) = bank.fires.get_mut(slot as usize) {
            f.advance(
                dt,
                feed.clamp(0., 1.),
                draft.clamp(-1., 1.),
                &mut bank.scratch,
            );
        }
    });
}

/// Straight RGBA8, row-major from the upper left. This address is stable within
/// the instance/thread. Recreate JS views if the Wasm memory buffer grows.
#[unsafe(no_mangle)]
pub extern "C" fn hearth_pixels(slot: u32) -> *const u8 {
    BANK.with_borrow(|bank| {
        bank.fires
            .get(slot as usize)
            .map_or(std::ptr::null(), |f| f.pixels.as_ptr().cast::<u8>())
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn hearth_read(slot: u32, field: u32) -> f64 {
    BANK.with_borrow(|bank| bank.fires.get(slot as usize).map_or(0., |f| f.read(field)))
}
