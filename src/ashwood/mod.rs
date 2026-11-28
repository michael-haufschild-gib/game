//! A single closed water circuit underneath five independent working rooms.
mod cut;
mod fittings;
mod station;
mod water;
use cut::Cut;
pub(crate) use station::attach;
use std::cell::{Cell, RefCell};

thread_local! {
    static CUT: Cell<Cut> = const { Cell::new(Cut::new()) };
    static PREVIEW: Cell<Option<(u16, f64)>> = const { Cell::new(None) };
    static REMAINDER: Cell<f64> = const { Cell::new(0.0) };
    static JOINED: Cell<u8> = const { Cell::new(0) };
    static DRAFT: RefCell<Option<[Option<f64>; 11]>> = const { RefCell::new(None) };
}

fn posed(mut cut: Cut) -> Cut {
    match PREVIEW.get() {
        Some((1100, value)) => cut.water.head = value,
        Some((1101, value)) => cut.water.divide = value,
        _ => {}
    }
    cut
}

#[unsafe(no_mangle)]
pub extern "C" fn ashwood_reset() {
    CUT.set(Cut::new());
    PREVIEW.set(None);
    REMAINDER.set(0.0);
    JOINED.set(0);
    DRAFT.take();
}

#[unsafe(no_mangle)]
pub extern "C" fn ashwood_read(field: u32) -> f64 {
    let cut = CUT.get();
    match field {
        13..=19 => posed(cut).record(field),
        20 | 21 => posed(cut).record(field - 20),
        22 => f64::from(JOINED.get()),
        _ => cut.record(field),
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn ashwood_step(dt: f64) {
    if !dt.is_finite() || dt <= 0.0 {
        return;
    }
    let saved = CUT.get();
    let mut moving = posed(saved);
    let mut elapsed = REMAINDER.get() + dt.min(0.1);
    const FRAME: f64 = 1.0 / 120.0;
    while elapsed + f64::EPSILON >= FRAME {
        moving.advance(FRAME);
        elapsed -= FRAME;
    }
    REMAINDER.set(elapsed.max(0.0));
    moving.water.head = saved.water.head;
    moving.water.divide = saved.water.divide;
    CUT.set(moving);
}

#[unsafe(no_mangle)]
pub extern "C" fn ashwood_load_begin() {
    DRAFT.replace(Some([None; 11]));
}

#[unsafe(no_mangle)]
pub extern "C" fn ashwood_load_value(field: usize, value: f64) -> u32 {
    DRAFT.with_borrow_mut(|draft| {
        let slot = draft.as_mut().and_then(|d| d.get_mut(field));
        if let Some(v) = slot
            && v.is_none()
            && value.is_finite()
        {
            *v = Some(value);
            return 1;
        }
        *draft = None;
        0
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ashwood_load_end(frontier: u32) -> u32 {
    let Some(fields) = DRAFT.take() else { return 0 };
    if fields.contains(&None) {
        return 0;
    }
    let Some(cut) = Cut::restore(fields.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    ashwood_reset();
    CUT.set(cut);
    1
}
