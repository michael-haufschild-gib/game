use super::{
    WIDTH, hungry_load_begin, hungry_load_end, hungry_load_value, hungry_read as f, hungry_reset,
    hungry_step,
};
use crate::{count, drag_to, grab, inspect, meter, prop, release, reset, step};

fn setup() {
    reset(16);
    hungry_reset();
}
fn id(kind: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(kind))
        .expect("the cook must have the real fitting")
}
fn put(i: u32, x: f32, y: f32) {
    grab(i as i32);
    assert_eq!(prop(i, 4), 1.);
    drag_to(x, y);
    release();
}
fn dock(i: u32, target: u32) {
    put(i, prop(target, 1), prop(target, 2));
}
fn animate(frames: u32, watch: bool) {
    for _ in 0..frames {
        step(1. / 60.);
        hungry_step(1. / 60., u32::from(meter(3) > 0.), u32::from(watch));
    }
}
fn serve() {
    dock(0, 5);
    put(1, 428., 225.);
    dock(2, 8);
    animate(720, false);
}
fn record() -> [f32; WIDTH] {
    std::array::from_fn(|i| f(i))
}
fn restore(row: [f32; WIDTH], frontier: u32) -> u32 {
    hungry_load_begin();
    for (i, v) in row.into_iter().enumerate() {
        assert_eq!(hungry_load_value(i, v), 1);
    }
    hungry_load_end(frontier)
}
#[test]
fn the_dry_countercup_delivers_no_meal_and_two_level_strokes_pay_the_original_trough_first() {
    setup();
    dock(id(2801), id(2802));
    dock(0, 5);
    put(1, 428., 225.);
    animate(210, false);
    assert!(meter(1) > 0.85);
    assert_eq!(f(10), 0.);
    assert_eq!(f(5), 0.);
    dock(2, 8);
    animate(720, false);
    assert_eq!(meter(0), 1.);
    assert_eq!(f(11), 32.);
    assert_eq!(f(5), 1.);
    assert!(f(13) >= 1.);
    inspect(4);
    assert_eq!(meter(3), 1.);
    dock(id(2801), id(2806));
    assert_eq!(f(15), 2.);
    assert_eq!(f(14), 1.);
    animate(27, true);
    let taken = record();
    let mut stolen = taken;
    stolen[13] += 1.;
    assert_eq!(restore(stolen, 18), 0);
    assert_eq!(restore(taken, 17), 0);
    assert_eq!(restore(taken, 18), 1);
    assert!(f(17) > 0. && f(17) < 1.);
}
#[test]
fn the_missed_heel_hits_the_joint_and_a_working_cook_can_dip_and_deliver_one_new_spoon() {
    setup();
    serve();
    let all = record();
    assert!(f(13) >= 2.);
    assert_eq!(f(4), 0.);
    assert_eq!(f(5), 0.);
    assert_eq!(prop(id(2803), 5), 0.);
    inspect(4);
    animate(2, false);
    dock(id(2800), id(2802));
    dock(id(2803), id(2804));
    animate(60, false);
    assert_eq!(f(4), 0.);
    assert_eq!(f(10), all[10]);
    dock(id(2803), 9);
    assert_eq!(f(6), 1.);
    assert_eq!(prop(id(2803), 1), 658.);
    dock(id(2803), id(2804));
    animate(12, false);
    let mid = record();
    assert_eq!(f(8), 1.);
    assert!(f(22) > 351.);
    hungry_reset();
    assert_eq!(restore(mid, 17), 1);
    animate(60, false);
    assert_eq!(f(4), 1.);
    assert_eq!(f(10), all[10] + 1.);
    dock(id(2800), id(2805));
    assert_eq!(f(15), 1.);
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_second_caught_helping_stays_on_its_own_board_for_the_next_shift() {
    setup();
    dock(id(2800), id(2802));
    serve();
    inspect(4);
    animate(3, false);
    put(id(2800), 737., 392.);
    dock(id(2801), id(2802));
    dock(id(2803), 9);
    dock(id(2803), id(2804));
    animate(80, false);
    assert_eq!([f(4), f(5)], [1., 1.]);
    dock(id(2801), id(2806));
    assert_eq!([f(4), f(5), f(14)], [1., 0., 1.]);
    let retained = record();
    hungry_reset();
    assert_eq!(restore(retained, 17), 1);
    assert_eq!(prop(id(2800), 1), 737.);
    assert_eq!(prop(id(2800), 2), 392.);
    assert_eq!(prop(id(2800), 5), 1.);
    assert_eq!(prop(id(2800), 6), 1.);
    assert_eq!(prop(id(2801), 5), 0.);
}
