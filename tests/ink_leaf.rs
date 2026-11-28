use ninth_bell::{
    cancel, drag_to, grab, ink_sight, inspect, load_begin_width, load_commit, load_value, meter, prop,
    release, reset, save, save_len, step,
};

fn draw(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn pass(frames: u32) {
    for _ in 0..frames { step(1. / 60.); }
}
fn apply_felt() { draw(6, 674., 380.); }
fn compare() {
    draw(0, 432., 336.);
    draw(1, 515., 336.);
    pass(130);
}
fn restore(data: &[f32]) -> u32 {
    assert_eq!(load_begin_width(51, data.len() as u32), 1);
    for (i, v) in data.iter().enumerate() { assert_eq!(load_value(i as u32, *v), 1); }
    load_commit()
}
fn record() -> Vec<f32> {
    let mut fields = Vec::new();
    for id in 0..save_len() { fields.push(save(id)); }
    fields
}

#[test]
fn a_dry_pull_buckles_both_leaves_but_a_half_turned_damp_edge_moves_independently() {
    reset(51);
    compare();
    grab(2);
    drag_to(632., 352.);
    assert!(meter(12) > 0.95 && meter(11) == 0.);
    assert_eq!([prop(2, 1), prop(2, 2)], [670., 370.]);
    release();
    pass(60);
    assert!(meter(12) < 0.01 && meter(14) == 0.);
    let dry_felt = meter(15);
    apply_felt();
    pass(120);
    // The felt gives its water to the pasted margin and none is lost.
    let damp = meter(13);
    assert!(meter(15) < dry_felt && (damp + 2. * meter(15) - 2.).abs() < 0.001);
    grab(2);
    drag_to(653., 366.);
    // The softened size lets the top leaf turn alone: half a pull, no tent.
    assert!((meter(11) - 0.5).abs() < 0.0001 && meter(12) == 0.);
    let state = record();
    cancel();
    assert!(meter(11) < 0.01 && meter(13) >= damp, "letting go keeps the water already given");
    assert_eq!(restore(&state), 1);
    assert_eq!(prop(3, 6), 0.);
    draw(2, 632., 352.);
    inspect(3);
    assert_eq!([meter(14), meter(3)], [1., 1.]);
}

#[test]
fn the_fold_can_open_without_the_practice_trial_but_an_unexamined_or_spoilt_strip_cannot_identify_the_inks() {
    reset(51);
    apply_felt();
    pass(180);
    draw(2, 632., 352.);
    inspect(3);
    assert_eq!([meter(14), meter(3)], [1., 0.]);
    draw(0, 432., 381.);
    draw(1, 515., 336.);
    pass(180);
    assert!(meter(9) > 0. && meter(8) > 0.95 && prop(3, 6) == 0.);
    draw(0, 432., 286.);
    compare();
    assert!(meter(5) > meter(4) + 19. && prop(3, 6) == 1.);
    inspect(3);
    let proved = record();
    reset(51);
    assert_eq!(restore(&proved), 1);
    assert_eq!([prop(2, 1), prop(2, 2), prop(6, 1), prop(6, 2)], [632., 352., 674., 391.]);
    assert_eq!(meter(3), 1.);
}

#[test]
fn past_pinned_and_unfinished_washes_keep_their_paper_and_atomic_restore_rejects_a_disconnected_corner() {
    reset(51);
    assert_eq!(restore(&[373., 373., 1., 1., 0., 0., 1., 1.]), 1);
    assert_eq!([meter(3), meter(11), meter(14)], [1., 1., 1.]);
    assert_eq!(restore(&[365., 335., 0.41, 0., 0., 0., 0., 0.]), 1);
    assert_eq!([meter(7), meter(11), meter(3)], [0.41, 0., 0.]);
    let original = record();
    let mut cracked = original.clone();
    cracked[6] = 1.;
    assert_eq!(restore(&cracked), 0);
    assert_eq!(record(), original);
}

#[test]
fn cancelling_either_spare_preserves_the_other_visible_band_and_water_already_given_to_the_paste() {
    for (hand, other) in [(0, 1), (1, 0)] {
        reset(51);
        ink_sight(3);
        let x = |id: u32| 432. + 83. * id as f32;
        apply_felt();
        draw(other as i32, x(other), 336.);
        grab(hand as i32);
        drag_to(x(hand), 369.);
        pass(95);
        assert_eq!(meter(9 + hand), 1.);
        let colour = meter(7 + other);
        let paper = meter(13);
        let water = meter(15);
        assert!(colour > 0.8 && paper > 0.72 && water < 0.65);
        let held = record();
        cancel();
        assert_eq!([prop(hand, 2), meter(9 + hand)], [298., 0.]);
        assert_eq!([meter(7 + other), meter(13), meter(15)], [colour, paper, water]);
        assert_eq!(restore(&held), 1);
        assert_eq!([meter(7 + other), meter(13), meter(15)], [colour, paper, water]);
        assert_eq!(meter(17) as u32, 1 << other);
        assert_eq!(prop(hand, 2), 298.);
        grab(hand as i32);
        drag_to(x(hand), 336.);
        pass(30);
        let front = meter(7 + hand);
        drag_to(x(hand), 369.);
        cancel();
        assert!(front > 0.4 && meter(7 + hand) == front && meter(9 + hand) == 0.);
    }
}

#[test]
fn the_printer_keeps_the_observed_comparison_when_both_marks_are_subsequently_spoiled() {
    reset(51);
    ink_sight(0);
    apply_felt();
    pass(150);
    draw(2, 632., 352.);
    compare();
    inspect(3);
    assert_eq!([meter(14), meter(17), meter(3)], [1., 0., 0.]);
    ink_sight(1);
    pass(1);
    assert_eq!(meter(17), 1.);
    draw(0, 432., 369.);
    ink_sight(2);
    pass(1);
    assert_eq!(meter(17), 3.);
    draw(1, 515., 369.);
    draw(6, 640., 395.);
    assert_eq!([meter(9), meter(10), prop(3,6)], [1., 1., 1.]);
    let observed = record();
    assert_eq!(restore(&observed), 1);
    inspect(3);
    assert_eq!(meter(3), 1.);
    let proven = record();
    let mut unproven = proven.clone();
    unproven[13] = 2.;
    assert_eq!(restore(&unproven), 0);
    assert_eq!(record(), proven);
    let damp = meter(13);
    pass(180);
    assert!(meter(13) < damp && meter(14) == 1. && meter(3) == 1.);
    ink_sight(3);
}

#[test]
fn an_interrupted_pad_carry_retains_actual_absorption_and_the_failed_pull_keeps_settling() {
    reset(51);
    draw(2, 632., 352.);
    assert!(meter(12) > 0.9);
    grab(6);
    drag_to(674., 380.);
    pass(90);
    let [paper, felt, tent] = [meter(13), meter(15), meter(12)];
    assert!(paper > 0.72 && felt < 0.65 && tent < 0.001);
    let pending = record();
    cancel();
    assert_eq!([prop(6,1), prop(6,2)], [553.,365.]);
    assert_eq!([meter(13), meter(15), meter(12)], [paper, felt, tent]);
    assert_eq!(restore(&pending), 1);
    assert_eq!([meter(13), meter(15), meter(12)], [paper, felt, tent]);
    apply_felt();
    grab(6);
    drag_to(490., 366.);
    pass(75);
    let replenished = meter(15);
    assert!(replenished > felt + 0.2 && meter(18) == 1.);
    let dipped = record();
    cancel();
    assert_eq!([meter(15), meter(16), meter(18)], [replenished, 1., 0.]);
    assert_eq!(restore(&dipped), 1);
    assert_eq!([prop(6,1), prop(6,2), meter(15)], [674., 391., replenished]);
}

#[test]
fn a_pad_left_on_the_dry_trestle_or_pavement_stays_there_and_only_the_wash_replenishes_it() {
    reset(51);
    apply_felt();
    pass(180);
    let water = meter(15);
    draw(6, 640., 395.);
    let desk = prop(6,2);
    assert!(desk > 388. && desk < 391.);
    assert_eq!([prop(6,1), meter(16), meter(18)], [640., 0., 0.]);
    let parked = record();
    pass(120);
    assert_eq!(meter(15), water);
    assert_eq!(restore(&parked), 1);
    assert_eq!([prop(6,1),prop(6,2)], [640.,desk]);
    draw(6, 710., 392.);
    assert_eq!([prop(6,1),prop(6,2),meter(18)], [710.,418.,0.]);
    draw(6, 490., 405.);
    pass(90);
    assert_eq!([prop(6,2),meter(18),meter(15)], [418., 0., water]);
    draw(6, 490., 348.);
    assert!(prop(6,2)>389. && prop(6,2)<392. && meter(18)==1.);
    pass(120);
    assert!(meter(15)>0.95);
}

#[test]
fn only_the_first_editions_peg_proves_an_earlier_comparison_after_the_spares_have_been_ruined() {
    let old = [406., 406., 0., 0., 1., 1., 1., 0.];
    assert_eq!(restore(&old), 1);
    assert_eq!([meter(14), meter(17), prop(3,6)], [1., 3., 1.]);
    let mut later = old.to_vec();
    later.extend([0.8, 0.6, 1., 1., 0.]);
    assert_eq!(restore(&later), 1);
    assert_eq!([meter(14), meter(17), prop(3,6)], [1., 0., 0.]);
    let before = record();
    later[7] = 1.;
    assert_eq!(restore(&later), 0);
    let mut floating = before.clone();
    floating[14] = 593.;
    floating[15] = 330.;
    assert_eq!(restore(&floating), 0);
    assert_eq!(record(), before);
}
