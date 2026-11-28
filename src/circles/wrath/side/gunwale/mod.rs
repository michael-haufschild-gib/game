//! Berto's flooded live well is on the other side of Vanna's red gunwale.
mod hull;
mod record;
mod station;
use hull::Hull;
pub(crate) use station::attach;
use std::cell::RefCell;
thread_local! {
    static PUNT:RefCell<Hull>=RefCell::new(Hull::default());
    static DRAFT:RefCell<Option<[Option<f32>;record::N]>>=const{RefCell::new(None)};
}
#[unsafe(no_mangle)]
pub extern "C" fn gunwale_reset() {
    PUNT.replace(Hull::default());
    DRAFT.take();
}
#[unsafe(no_mangle)]
pub extern "C" fn gunwale_step(dt: f32) {
    if !(0. ..=0.2).contains(&dt) || dt == 0. {
        return;
    }
    let levels =
        crate::core::world::WORLD.with_borrow(|w| w.retained(32).map(|r| (r.meter(4), r.meter(5))));
    PUNT.with_borrow_mut(|s| {
        if let Some((upper, lower)) = levels {
            s.head = lower - upper;
            s.tail = lower;
        }
        let n = (dt * 120.).ceil() as u8;
        for _ in 0..n {
            s.advance(dt / f32::from(n));
        }
    });
}
#[unsafe(no_mangle)]
pub extern "C" fn gunwale_read(i: usize) -> f32 {
    PUNT.with_borrow(|s| match i {
        13 => s.head,
        14 => s.tail,
        15 => f32::from(s.event),
        16 => s.rev as f32,
        17 => s.knock,
        _ => record::values(s).get(i).copied().unwrap_or_default(),
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn gunwale_load_begin() {
    DRAFT.replace(Some([None; record::N]));
}
#[unsafe(no_mangle)]
pub extern "C" fn gunwale_load_value(i: usize, x: f32) -> u32 {
    DRAFT.with_borrow_mut(|row| {
        if let Some(slot) = row.as_mut().and_then(|a| a.get_mut(i))
            && slot.is_none()
            && x.is_finite()
        {
            *slot = Some(x);
            return 1;
        }
        *row = None;
        0
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn gunwale_load_end(frontier: u32) -> u32 {
    let Some(row) = DRAFT.take() else {
        return 0;
    };
    if row.contains(&None) {
        return 0;
    }
    let Some(s) = record::read(row.map(Option::unwrap_or_default), frontier) else {
        return 0;
    };
    PUNT.replace(s);
    1
}
