use ninth_bell::circles::fraud::side::two_doors::{
    door_load_begin, door_load_end, door_load_value, door_read as value, door_reset, door_saved,
    door_step,
};
use ninth_bell::{count, drag_to, grab, inspect, prop, release, visit};
pub(super) fn room(scene: u32) {
    assert_eq!(visit(scene), 1);
}
pub(super) fn id(kind: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(kind))
        .unwrap_or_else(|| panic!("No fitting {kind} on this stage"))
}
pub(super) fn slide(kind: u16, x: f32, y: f32) {
    hold(kind);
    drag_to(x, y);
    release();
}
pub(super) fn dock(kind: u16, target: u16) {
    let i = id(target);
    slide(kind, prop(i, 1), prop(i, 2));
}
pub(super) fn hold(kind: u16) {
    let i = id(kind);
    grab(i as i32);
    assert_eq!(prop(i, 4), 1., "Expected the hand to acquire {kind}");
}
pub(super) fn see(kind: u16) {
    inspect(id(kind) as i32);
}
pub(super) fn wait(seconds: f32, paired: u32, certificates: u32) {
    for _ in 0..(seconds * 120.) as u32 {
        door_step(1. / 120., paired, certificates);
    }
}
pub(super) fn raw() -> [f32; 26] {
    std::array::from_fn(|i| door_saved(i))
}
pub(super) fn restore(v: [f32; 26], frontier: u32) -> u32 {
    door_load_begin();
    for (i, f) in v.into_iter().enumerate() {
        assert_eq!(door_load_value(i, f), 1);
    }
    door_load_end(frontier)
}
pub(super) fn red() {
    room(53);
    slide(3200, 888., 342.);
    dock(3201, 3202);
}
pub(super) fn blue() {
    room(54);
    slide(3203, 66., 342.);
    dock(3204, 3205);
}
pub(super) fn both() {
    door_reset();
    red();
    blue();
    wait(12., 1, 0);
}
pub(super) fn edges() {
    slide(3206, 803., 400.);
    slide(3207, 836., 348.);
    slide(3208, 764., 366.);
    slide(3209, 870., 383.);
    see(3210);
    assert_eq!(value(11), 1.);
}
pub(super) fn dated() {
    both();
    edges();
    see(3212);
    see(3219);
    slide(3213, 881., 357.);
    see(3214);
}
