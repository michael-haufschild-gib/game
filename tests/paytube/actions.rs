use ninth_bell::circles::greed::side::paytube::{
    paytube_get as f, paytube_load_begin, paytube_load_end, paytube_load_value, paytube_reset,
    paytube_saved, paytube_step,
};
use ninth_bell::{count, drag_to, grab, inspect, prop, release, visit};
pub(super) fn room(scene: u32) {
    assert_eq!(visit(scene), 1);
}
pub(super) fn part(k: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(k))
        .unwrap_or_else(|| panic!("Missing material {k}"))
}
pub(super) fn wait(scene: u32, seconds: f32) {
    for _ in 0..(seconds * 120.) as u32 {
        paytube_step(1. / 120., 1, scene);
    }
}
pub(super) fn held(k: u16) {
    let p = part(k);
    grab(p as i32);
    assert_eq!(prop(p, 4), 1., "The physical fitting {k} was unavailable");
}
pub(super) fn slide(k: u16, x: f32, y: f32) {
    held(k);
    drag_to(x, y);
    release();
}
pub(super) fn offer(k: u16, to: u16) {
    let p = part(to);
    slide(k, prop(p, 1), prop(p, 2));
}
pub(super) fn see(k: u16) {
    inspect(part(k) as i32);
}
pub(super) fn seed() {
    paytube_reset();
    room(25);
    wait(25, 0.03);
}
pub(super) fn launch(k: u16) {
    room(25);
    offer(k, 2702);
    wait(25, 4.);
    room(26);
}
pub(super) fn returned_knocks() -> [f32; 2] {
    offer(2700, 2704);
    let mut previous = f(15);
    let mut struck = [0.; 2];
    for _ in 0..820 {
        paytube_step(1. / 120., 1, 26);
        if f(15) != previous {
            previous = f(15);
            struck[f(16) as usize - 1] = f(17);
        }
    }
    struck
}
pub(super) fn resend(k: u16) {
    offer(k, 2704);
    wait(26, 7.);
}
pub(super) fn marks() {
    seed();
    launch(2700);
    offer(2703, 2705);
    resend(2700);
    assert_eq!(f(2), 1.);
    offer(2703, 2706);
    resend(2700);
    assert_eq!(f(2), 3.);
}
pub(super) fn record() -> [f32; 28] {
    std::array::from_fn(|i| paytube_saved(i))
}
pub(super) fn reopen(v: [f32; 28], stage: u32) -> u32 {
    paytube_load_begin();
    for (i, val) in v.into_iter().enumerate() {
        assert_eq!(paytube_load_value(i, val), 1);
    }
    paytube_load_end(stage)
}
