use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release,
    reset, save, save_len, step,
};

fn carry(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn onto(id: i32, other: u32) {
    carry(id, prop(other, 1), prop(other, 2));
}
fn pass(seconds: u32) {
    for _ in 0..seconds * 60 {
        step(1.0 / 60.0);
    }
}

fn assert_recovery(scene: u32) {
    assert_eq!(
        meter(3),
        1.0,
        "the witness or passage did not actually open"
    );
    let fields: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    reset(scene);
    assert_eq!(meter(3), 0.0);
    assert_eq!(load_begin(scene), 1);
    for (i, v) in fields.into_iter().enumerate() {
        assert_eq!(load_value(i as u32, v), 1);
    }
    assert_eq!(load_commit(), 1);
    assert_eq!(meter(3), 1.0, "a completed crossing disappeared on return");
}

#[test]
fn the_ferry_cannot_cross_on_the_eddy_line_but_takes_the_current_on_its_upstream_bridle() {
    reset(28);
    inspect(2);
    pass(5);
    assert!(
        meter(0) < 0.07 && meter(7) > 0.7,
        "stranded boat should drift against its catch"
    );
    onto(0, 5);
    let keel_y = prop(3, 2);
    carry(1, prop(1, 1), keel_y - 5.0);
    pass(7);
    assert!(prop(3, 1) > 620.0);
    inspect(6);
    assert_recovery(28);
}

#[test]
fn an_equal_split_still_starves_the_second_mill_until_the_crossing_tailrace_is_divided() {
    reset(29);
    carry(0, 435.5, 366.0);
    pass(6);
    assert!(meter(4) > meter(5) * 3.0 && prop(4, 6) == 0.0);
    onto(1, 6);
    pass(6);
    assert!((meter(4) - meter(5)).abs() < 0.05 && prop(4, 2) < 366.0);
    inspect(4);
    assert_recovery(29);
    let turns = [prop(2, 3), prop(3, 3)];
    let landing = prop(4, 2);
    pass(2);
    assert!((prop(2, 3) - turns[0]).abs() > 0.1);
    assert!((prop(3, 3) - turns[1]).abs() > 0.1);
    assert!((prop(4, 2) - landing).abs() < 0.001);
}

#[test]
fn the_middle_mask_can_clear_the_hull_while_taut_outer_masks_still_block_the_beam() {
    reset(30);
    let first = prop(0, 1);
    carry(0, 598.0, 378.0);
    assert!((prop(0, 1) - first).abs() > 50.0);
    onto(1, 8);
    pass(2);
    inspect(9);
    assert_eq!(meter(3), 0.0);
    carry(2, 375.0, 397.0);
    carry(3, 662.0, 397.0);
    pass(2);
    assert!(prop(6, 1) - prop(4, 1) > 160.0);
    inspect(9);
    assert_recovery(30);
}

#[test]
fn the_jettys_loudest_board_is_not_the_pile_that_yields_adas_statement() {
    reset(31);
    carry(0, 340.0, 402.0);
    onto(1, 4);
    pass(3);
    assert_eq!(
        prop(3, 6),
        0.0,
        "vibration without a local wake identified the box"
    );
    onto(1, 6);
    pass(3);
    inspect(3);
    assert!(
        prop(3, 1) > 650.0 && meter(3) == 0.0,
        "an unbraced box should drift to the fender"
    );
    onto(2, 7);
    inspect(3);
    assert_recovery(31);
}

#[test]
fn equalizing_relaxes_the_door_then_a_returned_feeder_drives_the_witness_ferry_through() {
    reset(32);
    carry(2, 582.0, 349.0);
    assert!(
        prop(2, 1) < 539.0,
        "the player overpowered a full head of water"
    );
    carry(0, 367.5, 371.0);
    carry(1, 491.0, 350.0);
    pass(5);
    assert!((meter(4) - meter(5)).abs() < 1.5);
    carry(2, 582.0, 349.0);
    pass(2);
    assert!(meter(0) < 0.01, "the moored ferry moved with no current");
    carry(0, 415.0, 371.0);
    pass(4);
    inspect(6);
    assert_recovery(32);
}

#[test]
fn an_upward_pull_wedges_the_sheave_even_after_the_raft_has_taken_its_weight() {
    reset(33);
    carry(2, 707.0, 382.0);
    pass(4);
    assert!(meter(0) < 0.005, "unsupported mud bearing let the cord run");
    onto(0, 5);
    onto(1, 3);
    carry(2, 541.0, 272.0);
    pass(3);
    assert!(meter(5) > 0.95 && meter(4) < 0.0 && meter(0) < 0.03);
    grab(2);
    drag_to(707.0, 380.0);
    cancel();
    assert!(prop(2, 1) < 550.0);
    carry(2, 707.0, 380.0);
    pass(4);
    inspect(6);
    assert_recovery(33);
}

#[test]
fn the_ninth_stitch_is_legible_only_on_the_level_refloated_sheet_in_grazing_light() {
    reset(34);
    // This station-specific test starts with the wet, blotted rubbing on its gauge.
    assert_eq!(ninth_bell::deposition_restore(2.0, 368.7, 368.7), 1);
    assert_eq!((prop(4, 5), prop(7, 5)), (0.0, 0.0));
    onto(3, 5);
    carry(0, 406.5, 380.0);
    carry(1, 472.0, 369.5);
    pass(4);
    assert!(
        (meter(8) - 360.0).abs() < 2.0 && prop(4, 6) == 0.0,
        "the obscuring lantern was ignored"
    );
    carry(2, 378.0, 371.0);
    assert_eq!((prop(4, 5), prop(7, 5), meter(9)), (1.0, 0.0, 1.0));
    grab(8);
    drag_to(560.0, 375.0);
    assert_eq!((prop(4, 5), meter(9)), (0.0, 0.0));
    cancel();
    assert_eq!((prop(4, 5), meter(9)), (1.0, 1.0));
    inspect(4);
    assert_recovery(34);
    assert_eq!((prop(4, 5), prop(7, 5)), (0.0, 0.0));
    assert_eq!(prop(7, 4), 2.0, "Ada did not take back her deposition");
}
