use ninth_bell::circles::violence::side::curtaincall::{
    curtain_get as f, curtain_load_begin, curtain_load_end, curtain_load_value, curtain_reset,
    curtain_saved, curtain_step,
};
use ninth_bell::physics::traverse::actor_reset;
use ninth_bell::{count, drag_to, grab, inspect, prop, release, visit};
pub(super) fn item(k: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(k))
        .unwrap_or_else(|| panic!("missing fitting {k}"))
}
pub(super) fn room(scene: u32, x: f32) {
    assert_eq!(visit(scene), 1);
    actor_reset(scene as f32 * 960. + x, 61000.);
    curtain_step(0., 1, 0);
}
pub(super) fn pick(k: u16) {
    let i = item(k);
    grab(i as i32);
    assert_eq!(prop(i, 4), 1., "Mara could not take {k}");
}
pub(super) fn slide(k: u16, x: f32, y: f32) {
    pick(k);
    drag_to(x, y);
    release();
}
pub(super) fn dock(k: u16, to: u16) {
    let i = item(to);
    slide(k, prop(i, 1), prop(i, 2));
}
pub(super) fn touch(k: u16) {
    inspect(item(k) as i32);
}
pub(super) fn time(count: u16) {
    for _ in 0..count {
        curtain_step(1. / 60., 1, 0);
    }
}
pub(super) fn moments() -> [f32; 19] {
    std::array::from_fn(|i| curtain_saved(i))
}
pub(super) fn reload(fields: [f32; 19], frontier: u32) -> u32 {
    curtain_load_begin();
    for (i, x) in fields.into_iter().enumerate() {
        assert_eq!(curtain_load_value(i, x), 1);
    }
    curtain_load_end(frontier)
}
pub(super) fn seen() {
    curtain_reset();
    room(46, 842.);
    slide(2300, 790., 385.);
    touch(2301);
    room(47, 22.);
    touch(2302);
    assert_eq!(f(1), 3.);
    dock(2303, 2304);
    time(100);
}
pub(super) fn offer() {
    dock(2310, 2311);
    time(222);
}
