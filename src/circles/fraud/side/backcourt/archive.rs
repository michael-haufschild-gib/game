use super::{
    BENCH, HELD, LIFTED,
    bench::{Bench, WIDTH},
};
use crate::circles::fraud::side::backcourt::feet;
use std::cell::Cell;
const PEOPLE_END: usize = WIDTH + feet::WIDTH;
const SIZE: usize = PEOPLE_END + super::clip::WIDTH;
thread_local! {static LOAD:Cell<Option<[Option<f32>;SIZE]>>=const{Cell::new(None)};}
pub(super) fn clear() {
    LOAD.set(None);
}
#[unsafe(no_mangle)]
pub extern "C" fn court_size() -> usize {
    SIZE
}
#[unsafe(no_mangle)]
pub extern "C" fn court_saved(i: usize) -> f32 {
    if i < WIDTH {
        return BENCH.get().fields()[i];
    }
    if i < PEOPLE_END {
        return feet::saved(i - WIDTH);
    }
    if i < SIZE {
        return super::clip::saved(i - PEOPLE_END);
    }
    0.
}
#[unsafe(no_mangle)]
pub extern "C" fn court_load_begin() {
    LOAD.set(Some([None; SIZE]));
}
#[unsafe(no_mangle)]
pub extern "C" fn court_load_value(i: usize, v: f32) -> u32 {
    let Some(mut draft) = LOAD.take() else {
        return 0;
    };
    let Some(cell) = draft.get_mut(i) else {
        return 0;
    };
    if cell.is_some() || !v.is_finite() {
        return 0;
    }
    *cell = Some(v);
    LOAD.set(Some(draft));
    1
}
#[unsafe(no_mangle)]
pub extern "C" fn court_load_end(frontier: u32) -> u32 {
    let Some(draft) = LOAD.take() else { return 0 };
    if draft.contains(&None) {
        return 0;
    }
    let data = draft.map(Option::unwrap_or_default);
    let Some(s) = Bench::from_fields(std::array::from_fn(|i| data[i]), frontier) else {
        return 0;
    };
    let people = &data[WIDTH..PEOPLE_END];
    if !feet::genuine(people, s.signed, s.striking) || !super::clip::restore(&data[PEOPLE_END..], s)
    {
        return 0;
    }
    HELD.set(None);
    LIFTED.set(false);
    BENCH.set(s);
    feet::restore(people);
    super::print::changed();
    1
}
