use super::*;
use ninth_bell::load_begin_width;

#[test]
fn a_cold_hook_and_an_unaligned_candle_cannot_feed_either_path() {
    reset(61);
    shift(9, 743., 397.);
    inspect(8);
    frames(120);
    assert_eq!(
        (meter(4), meter(9)),
        (0., 0.),
        "the empty hook is beyond Mara's reach"
    );
    shift(9, 743., 329.);
    inspect(8);
    assert_eq!(
        (meter(4), meter(9)),
        (0., 1.),
        "the low lantern illuminates the dock, outside the lens"
    );
    shift(9, 743., 394.);
    let partial = meter(4);
    assert!(partial > 0.1 && partial < 0.95);
    reload(61);
    assert!((meter(4) - partial).abs() < 0.001);
    shift(9, 743., 397.);
    assert!(meter(4) > 0.99);
    shift(9, 743., 329.);
    inspect(8);
    assert_eq!(
        (meter(4), meter(9)),
        (0., 0.),
        "the lamp can go back with Mara while the bearing is intact"
    );
}

#[test]
fn previous_illuminated_press_records_recover_their_light_without_erasing_mirror_work() {
    reset(61);
    let glass = 0.17;
    let old = [368., 0., glass, 0.35, 0.79, 0., 0., 0.];
    assert_eq!(load_begin_width(61, 8), 1);
    for (i, value) in old.into_iter().enumerate() {
        assert_eq!(load_value(i as u32, value), 1);
    }
    assert_eq!(load_commit(), 1);
    assert!((prop(2, 3) - glass).abs() < 0.001);
    assert_eq!((prop(8, 2), meter(9)), (227., 1.));
    assert!(meter(4) > 0.9);
    let original = save(4);
    assert_eq!(load_begin_width(61, 9), 0);
    assert_eq!(save(4), original);
}
