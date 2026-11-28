use ninth_bell::circles::fraud::side::backcourt::{
    court_get as get, court_load_begin, court_load_end, court_load_value, court_reset, court_saved,
    court_size, court_step,
};
use ninth_bell::{count, drag_to, grab, inspect, prop, release, visit};
pub(super) fn item(k: u16) -> u32 {
    (0..count())
        .find(|&i| prop(i, 0) == f32::from(k))
        .unwrap_or_else(||panic!("the drying gallery is missing fitting {k}"))
}
pub(super) fn grip(k: u16) {
    let i = item(k);
    grab(i as i32);
    assert_eq!(
        prop(i, 4),
        1.,
        "Mara takes the specific exposed fitting {k}"
    );
}
pub(super) fn move_to(k: u16, x: f32, y: f32) {
    grip(k);
    drag_to(x, y);
    release();
}
pub(super) fn join(k: u16, to: u16) {
    let n = item(to);
    move_to(k, prop(n, 1), prop(n, 2));
}
pub(super) fn touch(k: u16) {
    inspect(item(k) as i32);
}
pub(super) fn tick(n: u16) {
    for _ in 0..n {
        court_step(1. / 60.);
    }
}
pub(super) fn signed() {
    court_reset();
    visit(52);
    join(2400, 2401);
    tick(120);
    join(2400, 2402);
    tick(180);
    assert_eq!(get(0), 3.);
    visit(53);
}
pub(super) fn soaked() {
    join(2403, 2404);
    join(2403, 2405);
    tick(560);
    assert!(get(23) > 0.92, "the far wet edge must wick from the sponge");
}
pub(super) fn clean_pull() {
    signed();
    soaked();
    move_to(2406, 195., 376.72);
    move_to(2407, 278., 367.);
    assert_eq!(get(5), 3.);
}
pub(super) fn save() -> Vec<f32> {
    (0..court_size()).map(|index|court_saved(index)).collect()
}
pub(super) fn resume(s: &[f32], frontier: u32) -> u32 {
    court_load_begin();
    for (i, n) in s.iter().enumerate() {
        assert_eq!(court_load_value(i, *n), 1);
    }
    court_load_end(frontier)
}
