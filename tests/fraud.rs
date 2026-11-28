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
fn returned(scene: u32) {
    assert_eq!(meter(3), 1.0, "the evidence is still under cover");
    let stored: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    reset(scene);
    assert_eq!(meter(3), 0.0);
    assert_eq!(load_begin(scene), 1);
    for (i, v) in stored.into_iter().enumerate() {
        assert_eq!(load_value(i as u32, v), 1);
    }
    assert_eq!(load_commit(), 1);
    assert_eq!(meter(3), 1.0, "the checkpoint lost a published impression");
}
#[test]
fn the_clean_mirror_and_contact_proof_retain_their_different_ink_edges_in_grazing_light() {
    reset(49);
    onto(0, 4);
    carry(1, 436.0, 385.0);
    inspect(2);
    assert!(prop(7, 5) == 1.0 && prop(8, 5) == 0.0 && meter(3) == 0.0);
    onto(0, 5);
    carry(1, 314.0, 385.0);
    assert!(meter(7) < 0.06 && prop(2, 6) == 0.0);
    carry(1, 436.0, 385.0);
    inspect(2);
    returned(49);
    assert_eq!(
        prop(7, 5),
        1.0,
        "the drying proof should remain after opening the backing"
    );
}
#[test]
fn two_opposed_impressions_reveal_a_repair_seam_only_when_the_same_pins_register_both() {
    reset(50);
    carry(0, 505.0, 364.0);
    assert_eq!(prop(1, 5), 0.0, "a short sweep failed to ink the far edge");
    carry(0, 355.0, 364.0);
    carry(0, 569.0, 364.0);
    onto(1, 5);
    carry(3, 600., 349.);
    assert_eq!(prop(4, 6), 0.0);
    carry(0, 356.0, 364.0);
    onto(2, 5);
    carry(3, 600., 378.);
    assert_eq!(
        prop(4, 6),
        0.0,
        "registered proofs do not themselves extract the slug"
    );
    carry(3, 598., 349.);
    inspect(4);
    returned(50);
}
#[test]
fn soaking_the_ink_spot_spoils_the_trial_but_a_fresh_dry_corner_separates_the_two_bands() {
    reset(51);
    carry(0, 432., 369.);
    carry(1, 515., 336.);
    pass(4);
    assert!(meter(7) == 0.0 && meter(8) > 0.95 && prop(3, 6) == 0.0);
    carry(0, 432., 286.);
    carry(0, 432., 336.);
    pass(3);
    assert!(
        meter(5) - meter(4) > 19.0,
        "the oil mark should remain near its dry baseline"
    );
    carry(6, 674., 380.);
    pass(3);
    onto(2, 4);
    inspect(3);
    returned(51);
}
#[test]
fn two_matching_holes_do_not_open_the_roll_until_the_opposite_fold_and_tail_meet_the_third_plumb() {
    reset(52);
    carry(0, 463., 375.);
    carry(1, 541., 349.);
    for (id, x) in [(3, 454.), (4, 526.), (5, 596.)] {
        carry(id, x, 356.);
    }
    assert!(meter(0) > 0.60 && meter(0) < 0.70 && prop(6, 6) == 0.0);
    carry(2, 643., 387.);
    inspect(6);
    returned(52);
}
#[test]
fn the_upper_silhouette_persists_after_the_copyists_hand_is_relocated_to_the_lower_desk() {
    reset(53);
    carry(1, 483., 342.);
    onto(2, 9);
    carry(3, 499., 359.);
    assert!((meter(5) - 575.).abs() < 2. && prop(4, 6) == 0.);
    let initial = meter(4);
    grab(0);
    drag_to(524., 345.);
    assert!(
        (meter(4) - initial).abs() > 20.0,
        "reflected edge did not travel with its mirror"
    );
    cancel();
    assert_eq!(meter(4), initial);
    onto(0, 6);
    carry(3, 549., 358.7);
    assert!((meter(4) - 662.).abs() < 6.);
    inspect(4);
    returned(53);
}
#[test]
fn equal_height_alone_can_crush_both_sheets_until_the_stop_limits_the_shared_screw() {
    reset(54);
    carry(4, 657., 405.);
    assert!(meter(7) > meter(8) + 0.24 && prop(5, 6) == 0.);
    carry(4, 657., 328.);
    onto(0, 8);
    carry(1, 508., 374.);
    inspect(2);
    carry(4, 657., 405.);
    assert!((meter(7) - meter(8)).abs() < 0.02 && meter(7) > 0.47 && prop(5, 6) == 0.);
    carry(4, 657., 328.);
    carry(3, 459., 331.);
    carry(4, 657., 405.);
    inspect(5);
    returned(54);
}
#[test]
fn the_two_boards_gain_a_complete_sentence_only_after_lucias_bound_original_is_rubbed_on_both_sides()
 {
    reset(55);
    onto(0, 9);
    onto(1, 9);
    assert_eq!(prop(4, 6), 0.);
    onto(2, 9);
    carry(3, 341., 406.);
    carry(5, 560., 362.);
    assert_eq!(meter(0), 0.5);
    carry(5, 429., 362.);
    assert_eq!(
        meter(0),
        0.5,
        "a repeat pass on the same face made a reverse proof"
    );
    carry(4, 554., 374.);
    carry(5, 560., 362.);
    assert_eq!(meter(0), 1.);
    onto(6, 10);
    onto(7, 11);
    inspect(8);
    assert_eq!(
        meter(3),
        0.,
        "the pressure writing was legible under frontal light"
    );
    carry(3, 599., 406.);
    inspect(8);
    returned(55);
    assert_eq!(
        prop(2, 1),
        prop(9, 1),
        "the bound source was lost when Mara took its rubbing"
    );
}
