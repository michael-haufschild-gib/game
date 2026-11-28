use ninth_bell::circles::limbo::side::understudy::{
    understudy_bend, understudy_read as read, understudy_reset, understudy_restore,
    understudy_step, understudy_trace,
};
use ninth_bell::physics::traverse::{actor_get, actor_go, actor_reset, actor_tick};
use ninth_bell::{cancel, count, drag_to, grab, prop, release, visit};
const LAND: f32 = 3. * 960.;
fn enter() {
    understudy_reset();
    visit(3);
    actor_reset(LAND + 780., LAND + 1100.);
    walk(894.);
}
fn walk(x: f32) {
    actor_go(LAND + x, 491., 1);
    for _ in 0..540 {
        actor_tick(1. / 60.);
        understudy_step(1. / 60.);
    }
}
fn end() -> i32 {
    let Some(id) = (0..count()).find(|&i| prop(i, 0) == 1700.) else {
        panic!("The counting cord is absent under the carpenter's apron");
    };
    id as i32
}
fn put(x: f32, y: f32) {
    grab(end());
    drag_to(x, y);
    release();
}
fn settle() {
    for _ in 0..80 {
        understudy_step(1. / 60.);
    }
}

#[test]
fn entering_the_dry_joinery_puts_maras_weight_below_the_two_heads_and_releases_her_at_the_far_stair()
 {
    enter();
    assert!(actor_get(1) > 487.);
    assert_eq!(actor_get(4), 8.);
    assert_eq!(actor_get(9), 0.);
    assert_eq!(read(2), 1.);
    walk(978.);
    assert!(actor_get(1) > 487.);
    assert_eq!(actor_get(4), 8.);
    walk(1024.);
    assert!(actor_get(1) < 435.);
    assert_eq!(actor_get(9), 0.);
    walk(803.);
    assert!((actor_get(1) - 423.).abs() < 1.);
}
#[test]
fn both_apparent_bolts_and_an_empty_belay_produce_a_measurably_short_count() {
    for (x, y, course) in [(858., 454., 0.), (877., 435., 1.), (913., 435., 2.)] {
        enter();
        put(x, y);
        put(934., 451.);
        settle();
        assert_eq!(read(0), course);
        assert_eq!(read(1), 1.);
        assert!(read(8) < 7.);
        assert!(read(4) < 0.55);
        assert_eq!(read(9), 0.);
        assert_eq!(understudy_restore(course as u32, 1, 1, 0, 4), 1);
        put(896., 469.);
        put(934., 451.);
        settle();
        assert_eq!(understudy_bend(0, 2), 4.);
        assert!(read(8) > 12.);
        assert_eq!(read(4), 1.);
        assert_eq!(read(9), 1.);
    }
}
#[test]
fn cancelling_a_loaded_turn_returns_the_preceding_course_and_only_a_signed_travelling_bench_draws_the_row()
 {
    enter();
    put(913., 435.);
    grab(end());
    drag_to(896., 469.);
    assert_eq!(read(5), 3.);
    cancel();
    assert_eq!(read(0), 2.);
    assert_eq!(read(5), 2.);
    put(896., 469.);
    put(934., 451.);
    assert_eq!(understudy_restore(3, 1, 1, 0, 3), 0);
    assert_eq!(understudy_restore(3, 1, 1, 1, 4), 0);
    assert_eq!(understudy_restore(1, 1, 1, 1, 7), 0);
    understudy_trace(597., 1);
    assert_eq!(read(3), 0.);
    understudy_trace(705., 0);
    assert_eq!(read(3), 0.);
    understudy_trace(705., 1);
    assert_eq!(read(3), 1.);
    assert_eq!(understudy_restore(3, 1, 1, 1, 7), 1);
    assert_eq!(read(3), 1.);
}
