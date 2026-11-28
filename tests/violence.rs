use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release,
    reset, save, save_len, step,
};

fn move_part(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn onto(id: i32, other: u32) {
    move_part(id, prop(other, 1), prop(other, 2));
}
fn pass(seconds: u32) {
    for _ in 0..(seconds * 60) {
        step(1.0 / 60.0);
    }
}
fn returned(scene: u32) {
    assert_eq!(
        meter(3),
        1.0,
        "Mara did not make it to the evidence or through the passage"
    );
    let fields: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    reset(scene);
    assert_eq!(meter(3), 0.0);
    assert_eq!(load_begin(scene), 1);
    for (i, v) in fields.into_iter().enumerate() {
        assert_eq!(load_value(i as u32, v), 1);
    }
    assert_eq!(load_commit(), 1);
    assert_eq!(
        meter(3),
        1.0,
        "the raised passage or its evidence disappeared on return"
    );
}

#[test]
fn pigment_hides_a_heavier_wet_end_that_must_balance_under_the_upstream_sling() {
    reset(42);
    onto(1, 5);
    move_part(2, 310.0, 403.0);
    pass(4);
    assert!(meter(4) > 0.40 && prop(3, 1) < 409.0 && prop(6, 6) == 0.0);
    move_part(0, prop(3, 1) + 17.4, prop(0, 2));
    pass(5);
    assert!(prop(3, 1) > 605.0 && meter(4).abs() < 0.10);
    inspect(6);
    returned(42);
}
#[test]
fn balancing_the_branches_in_the_wrong_mortise_points_beside_the_real_brake() {
    reset(43);
    move_part(1, 438.0, 360.0);
    move_part(2, 401.0, 374.0);
    pass(3);
    assert!(meter(8).abs() < 0.02 && (meter(4) - meter(5)).abs() > 44.0);
    grab(0);
    drag_to(535.0, 406.0);
    assert!(prop(8, 1) > 570.0, "the cast stayed behind its moving tree");
    cancel();
    assert!(prop(8, 1) < 545.0);
    onto(0, 5);
    pass(2);
    assert!(prop(3, 6) > 0.0 && (meter(7) - 308.0).abs() < 3.0);
    inspect(3);
    returned(43);
}
#[test]
fn lowering_the_roof_alone_sweeps_its_grit_into_the_wheel() {
    reset(44);
    move_part(0, 403.0, 403.0);
    move_part(1, 404.0, 377.0);
    pass(4);
    assert!(meter(4) < 0.1 && meter(5) > 0.80 && prop(3, 6) == 0.0);
    move_part(2, 581.0, 352.0);
    pass(6);
    assert!(meter(5) < 0.13 && meter(8) > 0.50);
    inspect(3);
    returned(44);
}
#[test]
fn the_past_curtain_drops_without_input_but_the_plate_requires_both_things_mara_saw() {
    reset(45);
    let high = prop(6, 2);
    pass(3);
    assert!(prop(6, 2) > high + 43.0 && prop(3, 6) == 0.0);
    onto(0, 5);
    pass(5);
    assert_eq!(meter(0), 0.0, "an unaligned lamp exposed a witness plate");
    move_part(1, 403.0, 384.0);
    move_part(2, 501.0, 395.0);
    assert_eq!(
        meter(0),
        0.5,
        "the waiting boat alone is only half the testimony"
    );
    move_part(2, 532.0, 395.0);
    inspect(3);
    returned(45);
}
#[test]
fn shoes_at_opposite_guides_must_share_water_head_before_the_current_sill_lifts() {
    reset(46);
    onto(0, 6);
    onto(1, 7);
    move_part(2, 343.0, 403.0);
    move_part(4, 676.0, 410.0);
    pass(5);
    assert!(meter(4) - meter(5) > 0.80 && meter(8) < 0.05 && prop(5, 6) == 0.0);
    move_part(3, 552.0, 354.0);
    pass(8);
    assert!((meter(4) - meter(5)).abs() < 0.03 && prop(8, 2) < 350.0);
    inspect(5);
    returned(46);
}
#[test]
fn a_stripped_trolley_needs_a_continuous_bight_and_aligned_guide_to_move_the_brace() {
    reset(47);
    onto(2, 8);
    assert_eq!(meter(8), 0.0);
    onto(0, 6);
    move_part(1, 367.0, 405.0);
    onto(2, 8);
    onto(0, 7);
    move_part(3, 635.0, 373.0);
    assert_eq!(
        prop(3, 1),
        589.0,
        "an unguided carriage reached the missing shoe"
    );
    onto(0, 9);
    assert_eq!(prop(5, 6), 0.0);
    move_part(4, 674.0, 377.0);
    move_part(3, 635.0, 373.0);
    onto(0, 9);
    inspect(5);
    returned(47);
}
#[test]
fn both_paths_and_both_copyists_boards_survive_the_transfer_of_the_original_counterweight() {
    reset(48);
    onto(1, 8);
    move_part(2, 518.0, 405.0);
    pass(3);
    assert!(
        meter(4) < -0.65 && meter(5) > 0.8,
        "the unsupported upper walk should have settled on its braces"
    );
    onto(3, 9);
    onto(4, 10);
    inspect(6);
    assert!(meter(8) == 0.0 && meter(0) == 0.0 && meter(3) == 0.0);
    move_part(0, 398.0, 377.0);
    pass(5);
    assert!(meter(4) > -0.02);
    onto(3, 9);
    move_part(2, 518.0, 343.0);
    pass(2);
    assert!(
        meter(5) > 0.9,
        "the seated far brace did not hold independently of the rope"
    );
    onto(5, 10);
    onto(4, 10);
    inspect(6);
    assert!(
        meter(0) == 0.5 && meter(3) == 0.0,
        "both boards occupied a single support"
    );
    onto(4, 11);
    inspect(6);
    returned(48);
    assert!(
        prop(5, 1) < prop(4, 1),
        "the two copyists' boards can't exchange positions"
    );
}
