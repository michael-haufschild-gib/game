use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin, load_commit, load_value, meter, pick, prop,
    release, reset, save, save_len, step,
};

fn touch(id: u32) -> i32 {
    pick(prop(id, 1), prop(id, 2), 15.0)
}

/// A mating part is exported at its pin. Where two parts share one pin (the
/// usher's free rod rests on his elbow), their painted handholds separate them
/// in the house, so a touch on the bare pin may answer with either part.
fn shares_pin(id: u32, other: i32) -> bool {
    u32::try_from(other)
        .is_ok_and(|o| o != id && prop(o, 1) == prop(id, 1) && prop(o, 2) == prop(id, 2))
}

fn carry(id: u32, x: f32, y: f32) {
    let touched = touch(id);
    assert!(
        touched == id as i32 || shares_pin(id, touched),
        "the visible prop {id} must be reachable directly"
    );
    grab(id as i32);
    assert_eq!(prop(id, 4), 1., "the hand must take prop {id} itself");
    drag_to(x, y);
    release();
}

fn fit(id: u32, socket: u32) {
    carry(id, prop(socket, 1), prop(socket, 2));
}

fn settle(seconds: usize) {
    for _ in 0..60 * seconds {
        step(1.0 / 60.0);
    }
}

fn checkpoint(scene: u32) {
    let saved: Vec<f32> = (0..save_len()).map(save_slot).collect();
    reset(0);
    assert_eq!(load_begin(scene), 1);
    for (i, value) in saved.iter().enumerate() {
        assert_eq!(load_value(i as u32, *value), 1);
    }
    assert_eq!(load_commit(), 1);
    let restored: Vec<f32> = (0..save_len()).map(save_slot).collect();
    assert_eq!(saved, restored);
}

fn save_slot(i: u32) -> f32 {
    save(i)
}

#[test]
fn stair_pawl_needs_the_heavier_load_and_the_third_step_needs_the_free_tackle() {
    reset(2);
    fit(0, 2);
    settle(2);
    assert!(prop(3, 2) < prop(5, 2) - 10.0);
    inspect(5);
    assert_eq!(prop(5, 4), 0.0);
    carry(0, 285.0, 408.0);
    fit(1, 2);
    settle(2);
    inspect(touch(5));
    assert_eq!(prop(5, 4), 2.0);
    checkpoint(2);
    fit(0, 4);
    settle(2);
    assert_eq!(touch(6), -1);
    fit(0, 3);
    settle(2);
    assert!((meter(4) - meter(5)).abs() < 4.0);
    inspect(touch(6));
    assert_eq!(meter(3), 1.0);
}

#[test]
fn chalk_and_door_agree_only_with_both_support_triangles_and_the_right_light() {
    reset(3);
    fit(0, 5);
    fit(1, 6);
    carry(2, 532.0, 406.0);
    carry(3, 398.0, 365.0);
    assert_eq!(prop(2, 4), 0.0);
    inspect(4);
    assert_eq!(meter(3), 0.0);
    carry(0, 271.0, 386.0);
    fit(1, 5);
    fit(0, 6);
    assert_eq!(prop(2, 4), 2.0);
    carry(3, 300.0, 364.0);
    assert!((meter(4) - meter(5)).abs() > 20.0);
    checkpoint(3);
    carry(3, 398.0, 364.0);
    inspect(touch(4));
    assert_eq!(meter(3), 1.0);
    assert!(prop(4, 3) > 1.0);
}

#[test]
fn sight_glass_reads_the_blocked_puddle_until_its_low_intake_is_cleared() {
    reset(4);
    let dry_glass = meter(8);
    fit(0, 7);
    carry(2, 539.0, 350.0);
    settle(5);
    assert_eq!(meter(8), dry_glass);
    assert!((meter(4) - meter(7)).abs() > 6.0);
    fit(0, 8);
    settle(2);
    assert!((meter(8) - meter(4)).abs() < 2.5);
    carry(1, 379.0, 278.0);
    settle(4);
    let common = meter(4);
    assert!((common - meter(7)).abs() < 1.0);
    assert_eq!(touch(6), -1);
    checkpoint(4);
    carry(3, 642.0, common);
    inspect(touch(6));
    assert_eq!(meter(3), 1.0);
}

#[test]
fn usher_requires_the_outer_pin_and_the_stools_projected_missing_step() {
    reset(5);
    carry(0, 531.7, 323.7);
    carry(2, 516.0, 404.0);
    assert_eq!(prop(5, 5), 0.0);
    carry(3, 365.0, 312.0);
    assert_eq!(prop(5, 5), 1.0);
    assert_eq!(touch(4), -1);
    fit(1, 5);
    carry(2, 390.0, 404.0);
    assert_eq!(touch(4), -1);
    checkpoint(5);
    carry(2, 516.0, 404.0);
    assert!((meter(8) - meter(9)).abs() < 8.0);
    inspect(touch(4));
    assert_eq!(meter(3), 1.0);
}

#[test]
fn rolling_bench_recovers_from_its_stop_and_requires_the_float_then_the_short_arm() {
    reset(6);
    carry(0, 690.0, 373.0);
    assert_eq!(meter(8), 1.0);
    carry(0, 440.0, 373.0);
    assert_eq!(prop(0, 1), 495.0);
    carry(5, 363.0, 350.0);
    settle(2);
    assert_eq!(meter(8), 0.0);
    carry(0, 440.0, 373.0);
    inspect(touch(1));
    fit(4, 1);
    settle(1);
    assert!(meter(9) > 39.0);
    carry(0, 697.0, 373.0);
    assert_eq!(prop(0, 1), 596.0);
    assert_eq!(touch(6), -1);
    checkpoint(6);
    fit(2, 8);
    settle(2);
    assert!(meter(7).abs() < 0.045);
    carry(0, 697.0, 373.0);
    inspect(touch(6));
    assert_eq!(meter(3), 1.0);
}

#[test]
fn rejected_partial_or_duplicate_checkpoint_keeps_the_player_on_the_same_machine() {
    reset(3);
    carry(2, 530.0, 406.0);
    assert_eq!(load_begin(4), 1);
    assert_eq!(load_value(0, 0.4), 1);
    assert_eq!(load_commit(), 0);
    assert_eq!(load_begin(4), 1);
    assert_eq!(load_value(0, 0.4), 1);
    assert_eq!(load_value(0, 0.5), 0);
    assert_eq!(load_commit(), 0);
    assert_eq!(prop(2, 1), 530.0);
    grab(touch(2));
    drag_to(560.0, 406.0);
    cancel();
    assert_eq!(prop(2, 1), 530.0);
}
