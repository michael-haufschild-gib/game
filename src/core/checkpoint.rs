//! Staged, all-or-nothing restore. Missing, out-of-range or repeated fields
//! invalidate the transaction and never replace the current machine.
use crate::core::station;
use crate::core::world::{Room, WORLD};
use std::cell::RefCell;

struct Pending {
    scene: usize,
    phase: f32,
    data: Vec<Option<f32>>,
}

thread_local! {
    static PENDING: RefCell<Option<Pending>> = const { RefCell::new(None) };
}

pub(crate) fn discard() {
    PENDING.take();
}

#[unsafe(no_mangle)]
pub extern "C" fn save_len() -> u32 {
    WORLD.with_borrow(|world| world.active.fields as u32)
}

#[unsafe(no_mangle)]
pub extern "C" fn save(field: u32) -> f32 {
    WORLD.with_borrow(|world| world.active.station.saved(field as usize))
}

#[unsafe(no_mangle)]
pub extern "C" fn save_phase() -> f32 {
    WORLD.with_borrow(|world| world.active.remainder)
}

#[unsafe(no_mangle)]
pub extern "C" fn load_begin(scene: u32) -> u32 {
    let width = station::get(scene as usize).map_or(0, |s| s.fields as u32);
    load_begin_width(scene, width)
}

#[unsafe(no_mangle)]
pub extern "C" fn load_begin_width(scene: u32, width: u32) -> u32 {
    load_begin_at(scene, width, 0.)
}

#[unsafe(no_mangle)]
pub extern "C" fn load_begin_at(scene: u32, width: u32, phase: f32) -> u32 {
    let pending = station::get(scene as usize)
        .filter(|_| (0. ..crate::core::station::TICK).contains(&phase))
        .filter(|s| s.fields == width as usize || matches!((scene, width),
            (21, 8 | 11) | (27 | 61, 8) | (51, 8 | 13) | (2 | 7 | 11, 6) | (14, 5) | (15, 13 | 43) | (16, 9) | (36,7)))
        .map(|_| Pending {
            scene: scene as usize,
            phase,
            data: vec![None; width as usize],
        });
    let ok = pending.is_some();
    PENDING.replace(pending);
    u32::from(ok)
}

#[unsafe(no_mangle)]
pub extern "C" fn load_value(index: u32, value: f32) -> u32 {
    PENDING.with_borrow_mut(|pending| {
        let slot = pending
            .as_mut()
            .and_then(|draft| draft.data.get_mut(index as usize));
        if let Some(slot) = slot
            && slot.is_none()
            && value.is_finite()
        {
            *slot = Some(value);
            return 1;
        }
        *pending = None;
        0
    })
}

fn replace(scene: usize, data: &[f32], phase: f32) -> u32 {
    let Some(definition) = station::get(scene) else {
        return 0;
    };
    let Some(station) = (definition.load)(data) else {
        return 0;
    };
    let mut restored = Room::new(scene, definition.fields, station);
    restored.remainder = phase;
    WORLD.with_borrow_mut(|world| world.replace(restored));
    1
}

#[unsafe(no_mangle)]
pub extern "C" fn load_commit() -> u32 {
    let Some(draft) = PENDING.take() else {
        return 0;
    };
    let Some(data) = draft.data.into_iter().collect::<Option<Vec<_>>>() else {
        return 0;
    };
    let Some(data) = migrate(draft.scene, data) else {
        return 0;
    };
    replace(draft.scene, &data, draft.phase)
}

fn migrate(scene: usize, mut data: Vec<f32>) -> Option<Vec<f32>> {
    match (scene, data.len()) {
        (7, 6) => return crate::circles::lust::migrate_flight(&data).map(Vec::from),
        (11, 6) => data.extend([327., 409., 0.]),
        (21, 8 | 11) => return crate::circles::greed::migrate_balance(data),
        (27, 8) => return crate::circles::greed::bridge::migrate_bridge(&data).map(Vec::from),
        (36, 7) => return crate::circles::heresy::chapel::migrate(&data),
        (51, 8 | 13) => return crate::circles::fraud::migrate_ink(data),
        // Earlier presses had a permanently mounted lamp at the upper lens.
        (61, 8) => data.extend([1., 1.]),
        _ => {}
    }
    Some(data)
}

#[unsafe(no_mangle)]
pub extern "C" fn restore(scene: u32, a: f32, b: f32, c: f32, d: f32) -> u32 {
    discard();
    replace(scene as usize, &[a, b, c, d], 0.)
}

// A single-room v1 record beyond the press proves its release, but does not
// retain its earlier angle. Park it on the optical witness's resting mark.
#[unsafe(no_mangle)]
pub extern "C" fn keeper_previous_passage() -> u32 {
    replace(61, &crate::circles::treachery::spent_keeper(), 0.)
}

pub(crate) fn bit(value: f32) -> bool {
    value == 0.0 || value == 1.0
}

pub(crate) fn unit(value: f32) -> bool {
    (0.0..=1.0).contains(&value)
}

pub(crate) fn slot(value: f32, upper: u8) -> Option<u8> {
    ((0.0..=f32::from(upper)).contains(&value) && value.fract() == 0.0).then_some(value as u8)
}
