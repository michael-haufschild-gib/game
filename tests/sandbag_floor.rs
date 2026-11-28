use ninth_bell::{
    cancel, count, drag_to, grab, inspect, load_begin_width, load_commit, load_value, meter, prop,
    release, reset, save, save_len, step,
};
fn carry(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn frames(n: u16) {
    for _ in 0..n {
        step(1. / 60.);
    }
}
fn record() -> Vec<f32> {
    (0..save_len()).map(|n| save(n)).collect()
}
fn reopen(f: &[f32]) -> u32 {
    assert_eq!(load_begin_width(2, f.len() as u32), 1);
    for (i, v) in f.iter().enumerate() {
        assert_eq!(load_value(i as u32, *v), 1);
    }
    load_commit()
}
#[test]
fn a_missed_wet_bag_falls_at_the_release_mark_and_can_be_collected_after_reload() {
    reset(2);
    carry(1, 711., 271.);
    assert_eq!((prop(1, 1), prop(1, 2)), (711., 271.));
    frames(12);
    let midway = record();
    let y = prop(1, 2);
    assert!(y > 278. && y < 305.);
    assert_eq!(reopen(&midway), 1);
    assert_eq!(prop(1, 2), y);
    let mut compression = 0f32;
    for _ in 0..70 {
        step(1. / 60.);
        compression = compression.max(meter(7));
    }
    assert!(
        compression > 0.09,
        "the sewn hem compresses when it takes the falling wet sand"
    );
    assert_eq!((prop(1, 1), prop(1, 2)), (711., 410.));
    grab(1);
    drag_to(541., 350.);
    cancel();
    assert_eq!(prop(1, 1), 711.);
    carry(1, 432., 330.);
    frames(180);
    inspect(5);
    assert_eq!(prop(5, 4), 2.);
}
#[test]
fn a_loose_bag_makes_a_load_where_its_hem_lands_and_can_be_lifted_from_the_moving_tread() {
    reset(2);
    carry(1, 455., 220.);
    frames(200);
    assert_eq!(save(1), 4.);
    assert!(prop(2, 2) > 383. && (prop(1, 2) + 16. - prop(2, 2)).abs() < 0.6);
    carry(0, 455., 234.);
    frames(120);
    assert!(prop(0, 2) < prop(1, 2) - 29.);
    let balanced = record();
    assert_eq!(reopen(&balanced), 1);
    carry(1, 702., 266.);
    frames(280);
    assert!(prop(2, 2) < 357. && prop(0, 2) > 310.);
    assert_eq!(prop(1, 1), 702.);
}
#[test]
fn existing_shelf_and_hook_records_reopen_without_claiming_an_extra_bearing() {
    reset(2);
    let n = count();
    assert_eq!(reopen(&[0., 1., 1., 0., 1., 0.]), 1);
    assert_eq!(count(), n);
    assert_eq!(prop(0, 1), 284.);
    assert_eq!(prop(1, 1), 432.);
    let original = record();
    let mut invalid = original.clone();
    invalid[1] = 4.;
    invalid[12] = 880.;
    assert_eq!(reopen(&invalid), 0);
    assert_eq!(record(), original);
}
