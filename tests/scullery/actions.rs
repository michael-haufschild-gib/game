use ninth_bell::circles::gluttony::side::scullery::{
    scullery_get as field, scullery_load_begin, scullery_load_end, scullery_load_value,
    scullery_reset, scullery_saved, scullery_step,
};
use ninth_bell::{count, drag_to, grab, inspect, prop, release, visit};

pub(super) fn id(k: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(k))
        .unwrap_or_else(|| panic!("missing {k}"))
}
pub(super) fn pick(k: u16) {
    let i = id(k);
    grab(i as i32);
    assert_eq!(
        prop(i, 4),
        1.,
        "apparatus should take the actual handle {k}"
    );
}
pub(super) fn slide(k: u16, x: f32, y: f32) {
    pick(k);
    drag_to(x, y);
    release();
}
pub(super) fn dock(from: u16, to: u16) {
    slide(from, prop(id(to), 1), prop(id(to), 2));
}
pub(super) fn press(k: u16) {
    inspect(id(k) as i32);
}
pub(super) fn frames(n: usize) {
    for _ in 0..n {
        scullery_step(1. / 60.);
    }
}
pub(super) fn room(n: u32) {
    assert_eq!(visit(n), 1);
}
pub(super) fn opened() {
    scullery_reset();
    room(19);
}
pub(super) fn level() {
    slide(1801, 760., 374.);
    frames(150);
    assert_eq!(field(17), 1.);
}
pub(super) fn drained() {
    dock(1804, 1806);
}
pub(super) fn deliver(serve: u16) {
    level();
    dock(1800, serve);
    drained();
    frames(600);
    assert_eq!(field(3), 3.);
    room(20);
}
pub(super) fn rubbed() {
    opened();
    deliver(1803);
    dock(1807, 1809);
    slide(1810, 86., 479.);
    press(1811);
    assert_eq!(field(9), 1.);
}
pub(super) fn save() -> [f32; 15] {
    std::array::from_fn(|i| scullery_saved(i))
}
pub(super) fn restore(s: [f32; 15], frontier: u32) -> u32 {
    scullery_load_begin();
    for (i, v) in s.into_iter().enumerate() {
        assert_eq!(scullery_load_value(i, v), 1);
    }
    scullery_load_end(frontier)
}
