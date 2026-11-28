use super::{
    live,
    paper::{COLS, ROWS},
};
use std::cell::{Cell, RefCell};
thread_local! {
    static REVISION: Cell<u32>=const{Cell::new(1)};
    static INK: RefCell<[u8;COLS*ROWS]>=const{RefCell::new([0;COLS*ROWS])};
}
pub(super) fn changed() {
    REVISION.set(REVISION.get().wrapping_add(1));
}
#[unsafe(no_mangle)]
pub extern "C" fn court_revision() -> u32 {
    REVISION.get()
}
#[unsafe(no_mangle)]
pub extern "C" fn court_bitmap() -> *const u8 {
    let s = live();
    INK.with_borrow_mut(|sheet| {
        for (i, pixel) in sheet.iter_mut().enumerate() {
            *pixel = (s.paper.grain(i % COLS, i / COLS, s.signed) * 242.).round() as u8;
        }
        sheet.as_ptr()
    })
}
