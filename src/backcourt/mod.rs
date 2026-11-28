//! Reversed sanguine counterproof from two neighbours, held at the wrist.
mod archive;
mod bench;
mod clip;
mod fittings;
mod paper;
mod print;
mod station;
use crate::traverse::court_feet as feet;
pub use archive::{court_load_begin, court_load_end, court_load_value, court_saved, court_size};
use bench::Bench;
pub use clip::{court_clip, court_wire_y};
pub use print::{court_bitmap, court_revision};
pub(crate) use station::attach;
use std::cell::Cell;
thread_local! {
    static BENCH:Cell<Bench>=const{Cell::new(Bench::first())};
    static HELD:Cell<Option<Bench>>=const{Cell::new(None)};
    static LIFTED:Cell<bool>=const{Cell::new(false)};
}
fn live() -> Bench {
    HELD.get().unwrap_or_else(|| BENCH.get())
}
#[unsafe(no_mangle)]
pub extern "C" fn court_reset() {
    BENCH.set(Bench::first());
    HELD.set(None);
    LIFTED.set(false);
    archive::clear();
    clip::clear();
    print::changed();
    feet::reset();
}
#[unsafe(no_mangle)]
pub extern "C" fn court_step(dt: f32) {
    if !dt.is_finite() || dt <= 0. {
        return;
    }
    let h = dt.min(0.1);
    let mut s = live();
    if s.destination != 0 {
        clip::tick(h);
    }
    feet::step(h, s.signed, s.striking);
    if s.striking != 0 && feet::at_rule(s.striking) {
        s.press(h);
    }
    if s.sponge == 2 && s.paper.edge < 1. && !LIFTED.get() {
        let n = (h * 120.).ceil() as u8;
        for _ in 0..n {
            s.paper.wick(h / f32::from(n));
        }
    }
    if HELD.get().is_some() {
        // Letting go of an unfinished heel or draw strap can undo that stroke.
        // Water already absorbed from the sponge belongs to the sheet.
        let mut committed = BENCH.get();
        committed.paper.water = s.paper.water;
        BENCH.set(committed);
        HELD.set(Some(s));
    } else {
        BENCH.set(s);
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn court_person(i: usize, f: u32) -> f32 {
    feet::read(i, f)
}
#[unsafe(no_mangle)]
pub extern "C" fn court_get(i: usize) -> f32 {
    live().fields().get(i).copied().unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn court_ink(x: usize, y: usize) -> f32 {
    let s = live();
    s.paper.grain(x, y, s.signed)
}
