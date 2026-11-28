use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release,
    reset, save, save_len, step,
};

fn move_piece(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}

fn rest(seconds: u32) {
    for _ in 0..60 * seconds {
        step(1.0 / 60.0);
    }
}

fn read_and_return(scene: u32, evidence: u32) {
    assert_eq!(prop(evidence, 6), 1.0, "the evidence cannot be reached");
    inspect(evidence as i32);
    let snapshot: Vec<_> = (0..save_len()).map(|field| save(field)).collect();
    reset(scene);
    assert_eq!(meter(3), 0.0);
    assert_eq!(load_begin(scene), 1);
    for (i, value) in snapshot.into_iter().enumerate() {
        assert_eq!(load_value(i as u32, value), 1);
    }
    assert_eq!(load_commit(), 1);
    assert_eq!(meter(3), 1.0, "the finding was lost on return");
    assert_eq!(
        prop(evidence, 6),
        0.0,
        "the receipt could be collected twice"
    );
}

#[test]
fn a_loaded_balance_must_be_tared_empty_to_expose_the_false_bottom() {
    reset(21);
    move_piece(0, 375.0, 326.0);
    move_piece(1, 571.0, 326.0);
    move_piece(2, 481.4, 285.0);
    rest(2);
    assert_eq!(meter(8), 0.0);
    move_piece(3, 290.0, 400.0);
    rest(2);
    assert_eq!(meter(8), 1.0);
    move_piece(3, prop(0, 1), prop(0, 2) + 30.0);
    rest(1);
    assert!(prop(0, 2) > prop(1, 2));
    move_piece(4, prop(1, 1), prop(1, 2) + 30.0);
    rest(2);
    assert!(prop(0, 2) + 25.0 < prop(1, 2));
    read_and_return(21, 5);
}

#[test]
fn the_full_iron_sinks_while_the_hollow_casting_floats_and_unseals_on_the_rake() {
    reset(22);
    move_piece(0, 438.0, 367.0);
    move_piece(1, 575.0, 367.0);
    rest(2);
    assert!(prop(1, 2) - prop(5, 2) > 49.0);
    assert!(prop(0, 2) - prop(4, 2) < 5.0);
    assert_eq!(prop(3, 6), 0.0);
    move_piece(2, 571.0, 381.0);
    rest(3);
    assert!(prop(3, 1) > prop(0, 1) + 60.0);
    read_and_return(22, 3);
}

#[test]
fn the_lever_requires_a_supported_pivot_swap_and_an_advantage_in_torque() {
    reset(23);
    let old_pivot = prop(1, 1);
    move_piece(1, 616.0, 397.0);
    assert_eq!(prop(1, 1), old_pivot);
    move_piece(0, 652.0, 405.0);
    move_piece(1, 616.0, 397.0);
    rest(2);
    assert_eq!(prop(4, 6), 0.0);
    move_piece(2, 301.0, 405.0);
    let old_cabinet = prop(3, 2);
    rest(2);
    assert!(prop(3, 2) < old_cabinet - 32.0);
    read_and_return(23, 4);
}

#[test]
fn the_slack_tail_jams_the_wheel_and_the_two_drums_have_different_travel() {
    reset(24);
    move_piece(3, 400.0, 371.0);
    assert!(prop(3, 1) < 360.0);
    move_piece(2, 522.0, 390.0);
    move_piece(3, 376.0, 371.0);
    assert!(meter(4) > meter(5) && prop(5, 6) == 0.0);
    move_piece(0, 467.0, 332.0);
    move_piece(1, 506.0, 354.0);
    assert!((prop(4, 2) - 346.0).abs() < 5.0);
    assert!((meter(5) - 100.0).abs() < 7.0);
    read_and_return(24, 5);
}

#[test]
fn the_same_coin_returns_to_the_buyer_then_takes_the_concealed_rail() {
    reset(25);
    inspect(3);
    rest(3);
    assert!(prop(3, 1) < 375.0 && prop(4, 6) == 0.0);
    inspect(3);
    move_piece(1, 477.0, 319.0);
    move_piece(2, 531.0, 367.0);
    inspect(3);
    rest(3);
    assert!(prop(3, 1) > 640.0);
    assert_eq!(prop(4, 6), 0.0, "the underside still faces away");
    move_piece(0, 525.0, 394.0);
    read_and_return(25, 4);
}

#[test]
fn the_raking_light_distinguishes_the_ropes_shadow_from_maras_own_gouges() {
    reset(26);
    move_piece(0, 376.0, 355.0);
    move_piece(1, 504.0, 310.0);
    move_piece(2, 313.0, 403.0);
    rest(1);
    assert_eq!(prop(4, 6), 0.0);
    move_piece(0, 555.0, 355.0);
    rest(1);
    assert_eq!(prop(4, 6), 1.0);
    grab(4);
    drag_to(646.0, 345.0);
    cancel();
    assert!(prop(4, 1) < 557.0 && prop(6, 6) == 0.0);
    move_piece(4, 646.0, 345.0);
    read_and_return(26, 6);
}

#[test]
fn the_two_bridge_leaves_must_bear_the_cart_before_the_receipts_can_be_matched() {
    reset(27);
    move_piece(1, 584.0, 383.0);
    rest(2);
    assert!(prop(1, 1) < 566.0, "the loaded trolley did not roll back");
    move_piece(2, 566.0, 397.0);
    move_piece(5, 716.0, 350.0);
    assert_eq!(prop(6, 6), 0.0);
    move_piece(0, 293.0, 370.0);
    rest(2);
    move_piece(1, 584.0, 383.0);
    move_piece(2, 566.0, 397.0);
    move_piece(3, 684.0, 365.0);
    rest(2);
    move_piece(4, 618.0, 386.0);
    move_piece(5, 716.0, 350.0);
    assert!(prop(5, 1) < 400.0);
    move_piece(4, 618.0, 357.0);
    move_piece(1, 727.0, 384.0);
    move_piece(5, 716.0, 350.0);
    read_and_return(27, 6);
}
