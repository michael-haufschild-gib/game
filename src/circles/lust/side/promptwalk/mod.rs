//! Compare the upstairs announcement and the lower desk on the same piece of soot.
mod paper;
mod record;
pub(crate) mod spool;
mod station;
mod upper;
use crate::core::props::Point;
use paper::{Paper, TEETH};
pub use record::{
    promptwalk_load_begin, promptwalk_load_end, promptwalk_load_value, promptwalk_saved,
};
pub use spool::{promptwalk_house_copy, promptwalk_spool};
pub(crate) use station::attach;
use std::cell::Cell;
use upper::Balcony;
#[derive(Clone, Copy)]
struct Walks {
    high: Balcony,
    low: Paper,
}
impl Walks {
    const fn new() -> Self {
        Self {
            high: Balcony::ready(),
            low: Paper::fresh(),
        }
    }
}
#[derive(Clone, Copy)]
struct Trial {
    state: Walks,
    kind: u16,
    tip: Point,
}
thread_local! {
    static HOUSE:Cell<Walks>=const{Cell::new(Walks::new())};
    static HAND:Cell<Option<Trial>>=const{Cell::new(None)};
    static AWAY:Cell<bool>=const{Cell::new(false)};
    static PAPER_REVISION:Cell<u32>=const{Cell::new(0)};
}
fn picture() -> Walks {
    HAND.get().map_or_else(|| HOUSE.get(), |h| h.state)
}
fn reprint() {
    PAPER_REVISION.set(PAPER_REVISION.get().wrapping_add(1));
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_paper_revision() -> u32 {
    PAPER_REVISION.get()
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_reset() {
    HOUSE.set(Walks::new());
    HAND.set(None);
    AWAY.set(false);
    promptwalk_house_copy(0);
    record::discard();
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_wardrobe(front: u32) {
    AWAY.set(front >= 12);
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_read(i: u32) -> f32 {
    let Walks { high, low } = picture();
    match i {
        0 => high.stop,
        1 => high.pull,
        2 => high.swing(),
        3 => high.outcome().into(),
        4 => high.cuff.into(),
        5 => low.bridge,
        6 => low.draw,
        7 => low.written as f32,
        8 => low.paired.into(),
        9 => low.two_strokes().into(),
        10 => f32::from(high.recorded),
        11 => HOUSE.get().high.cuff.into(),
        12 => HOUSE.get().low.paired.into(),
        13 => spool::Roll::mounted().source().into(),
        _ => 0.,
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_mark(track: u32, index: u32) -> f32 {
    let s = picture();
    let i = index as usize;
    if i >= TEETH {
        return 0.;
    }
    let t = (i as f32 + 0.5) / TEETH as f32;
    if track == 2 && s.high.recorded >= 0 {
        return paper::impression(t, s.high.recorded_swing());
    }
    if i >= s.low.written {
        return 0.;
    }
    if track == 0 && s.high.cuff != 0 {
        paper::upper(t, s.high.recorded_swing())
    } else if track == 1 {
        s.low.mark(i)
    } else {
        0.
    }
}
