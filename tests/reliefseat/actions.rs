use ninth_bell::circles::greed::side::reliefseat::{
    seat_get as f, seat_load_begin, seat_load_end, seat_load_value, seat_reset, seat_saved,
    seat_step,
};
use ninth_bell::{count, drag_to, grab, inspect, prop, release, visit};
pub(super) fn room(id: u32) {
    assert_eq!(visit(id), 1);
}
pub(super) fn item(k: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(k))
        .unwrap_or_else(|| panic!("missing seat fitting {k}"))
}
pub(super) fn pick(k: u16) {
    let id = item(k);
    grab(id as i32);
    assert_eq!(prop(id, 4), 1., "material {k} should be within the work");
}
pub(super) fn move_to(k: u16, x: f32, y: f32) {
    pick(k);
    drag_to(x, y);
    release();
}
pub(super) fn dock(a: u16, b: u16) {
    let id = item(b);
    move_to(a, prop(id, 1), prop(id, 2));
}
pub(super) fn press(k: u16) {
    inspect(item(k) as i32);
}
pub(super) fn wait(frames: usize) {
    for _ in 0..frames {
        seat_step(1. / 60.);
    }
}
pub(super) fn fields() -> [f32; 23] {
    std::array::from_fn(|i| seat_saved(i))
}
pub(super) fn reload(s: [f32; 23], frontier: u32) -> u32 {
    seat_load_begin();
    for (i, v) in s.into_iter().enumerate() {
        assert_eq!(seat_load_value(i, v), 1);
    }
    seat_load_end(frontier)
}
pub(super) fn pay() {
    seat_reset();
    room(24);
    dock(2100, 2111);
    move_to(2101, 764., 305.);
    wait(240);
}
pub(super) fn landing() {
    pay();
    room(25);
    press(2102);
    room(24);
    move_to(2101, 764., 337.);
    wait(160);
    dock(2103, 2104);
    move_to(2105, 891., 399.);
    press(2106);
    assert_eq!(
        f(8),
        1.,
        "the read blank and the number on the single real board must agree"
    );
}
pub(super) fn fit(route: u8) {
    if route == 1 {
        move_to(2109, 807., 379.);
        dock(2110, 2113);
    } else {
        let y = f(24) - 36.;
        move_to(2107, f(23) - 12., y);
        move_to(2108, f(23) + 13., y);
        move_to(2109, 905., 379.);
    }
    assert_eq!(f(31), f32::from(route));
}
