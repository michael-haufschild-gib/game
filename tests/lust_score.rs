use ninth_bell::circles::lust::side::promptwalk::{
    promptwalk_house_copy, promptwalk_mark, promptwalk_read, promptwalk_reset, promptwalk_spool,
};
use ninth_bell::{count, drag_to, grab, inspect, meter, prop, release, reset, step, visit};

fn move_part(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn guide(kind: u32, x: f32, y: f32) {
    let Some(found) = (0..count()).find(|&i| prop(i, 0) == kind as f32) else {
        panic!("No recording needle of kind {kind} in the active gallery");
    };
    move_part(found as i32, x, y);
}
fn take(bridge: f32) {
    promptwalk_reset();
    visit(8);
    guide(1900, 829., 347.);
    guide(1901, 924., 332.);
    guide(1902, 908., 306.);
    visit(9);
    guide(1905, bridge, 443.);
    guide(1906, 922., 405.);
}
fn press() {
    for _ in 0..130 {
        step(1. / 60.);
    }
}
fn thread() {
    reset(13);
    move_part(1, 552., 306.);
    move_part(2, 656., 348.);
    move_part(0, 464., 246.);
    move_part(3, 584., 345.);
    inspect(4);
    press();
}

#[test]
fn a_partial_take_is_silent_at_the_last_drum_then_both_personal_grooves_follow_the_paper() {
    take(815.);
    assert_eq!(promptwalk_read(13), 0.);
    thread();
    assert_eq!(prop(5, 6), 0.);
    assert_eq!(meter(11), -1.);
    visit(9);
    guide(1905, 852., 443.);
    guide(1906, 834., 405.);
    guide(1906, 922., 405.);
    let original: Vec<_> = (0..40)
        .map(|i| (promptwalk_mark(0, i), promptwalk_mark(1, i)))
        .collect();
    thread();
    assert_eq!(promptwalk_read(13), 1.);
    for (i, mark) in original.into_iter().enumerate() {
        assert_eq!(
            (promptwalk_spool(0, i as u32), promptwalk_spool(1, i as u32)),
            mark
        );
    }
    assert_eq!(prop(5, 6), 1.);
    assert!(meter(11) > 0.49 && meter(12) > meter(11) + 0.13 && meter(13) > meter(12) + 0.11);
    assert_eq!(
        meter(10),
        -1.,
        "felt on the upper mouth admits only the common blow from below"
    );
}

#[test]
fn moving_felt_to_the_lower_mouth_exposes_the_fold_and_silences_both_pen_strokes() {
    take(852.);
    thread();
    move_part(0, 441., 339.);
    inspect(4);
    press();
    assert_eq!(prop(5, 6), 0.);
    assert!(meter(14) < meter(10) && meter(10) > 0.);
    assert_eq!((meter(12), meter(13)), (-1., -1.));
}

#[test]
fn the_old_house_score_plays_without_giving_either_lodger_a_cuff_then_yields_to_their_real_take() {
    promptwalk_reset();
    promptwalk_house_copy(1);
    thread();
    assert_eq!(promptwalk_read(13), 2.);
    assert_eq!(promptwalk_read(11), 0.);
    assert_eq!(promptwalk_mark(1, 27), 0.);
    assert!(promptwalk_spool(1, 27) > 0.8);
    assert_eq!(prop(5, 6), 1.);
    move_part(3, 544., 345.);
    inspect(4);
    press();
    assert!(meter(12) < meter(11) && meter(13) < meter(12));
    assert_eq!(prop(5, 6), 0.);
    take(852.);
    promptwalk_house_copy(1);
    assert_eq!(promptwalk_read(13), 1.);
    assert_eq!(promptwalk_spool(1, 27), promptwalk_mark(1, 27));
}
