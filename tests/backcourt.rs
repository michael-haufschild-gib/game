#[path = "backcourt/bench.rs"]
mod bench;
use bench::{clean_pull, grip, item, join, move_to, resume, save, signed, soaked, tick, touch};
use ninth_bell::circles::fraud::side::backcourt::{
    court_get as get, court_ink, court_person, court_reset,
};
use ninth_bell::{cancel, drag_to, prop, visit};
#[test]
fn the_same_signer_walks_to_the_requested_thumb_before_the_second_pressure_is_taken() {
    court_reset();
    visit(52);
    let home = court_person(0, 0);
    join(2400, 2402);
    tick(3);
    assert_eq!(get(0), 0.);
    assert_eq!(get(11), 0., "Ottavia cannot press from her own entry");
    tick(59);
    assert!(court_person(0, 0) > home + 29.);
    let half = save();
    assert_eq!(resume(&half, 52), 1);
    tick(110);
    assert_eq!(get(0), 2.);
    join(2400, 2401);
    tick(180);
    assert_eq!(get(0), 3.);
    assert_eq!(prop(item(2400), 6), 0.);
    tick(700);
    assert!((court_person(1, 0) - 53. * 960. - 173.).abs() < 3.);
    assert!((court_person(0, 0) - 53. * 960. - 312.).abs() < 3.);
}
#[test]
fn a_dry_grain_and_a_wet_sideways_pull_leave_different_visible_unusable_impressions() {
    signed();
    move_to(2407, 278., 367.);
    assert_eq!(get(5), 1.);
    let dry = court_ink(24, 5);
    assert_eq!(prop(item(2408), 6), 0.);
    soaked();
    assert_eq!(get(5), 0.);
    move_to(2407, 278., 367.);
    assert_eq!(get(5), 2.);
    assert!(
        court_ink(18, 8) > dry,
        "crosswise slip must transfer chalk away from the clean heel"
    );
    assert_eq!(prop(item(2408), 6), 0.);
    soaked();
    move_to(2406, 195., 376.72);
    move_to(2407, 278., 367.);
    assert_eq!(get(5), 3.);
    assert!(court_ink(24, 5) > 0.8 && court_ink(12, 5) > 0.8 && court_ink(10, 5) > 0.62);
    assert_eq!(
        court_ink(18, 5),
        0.,
        "a clean proof separates both thin strokes"
    );
}
#[test]
fn both_places_can_hold_the_margin_until_a_waiting_person_takes_it() {
    clean_pull();
    join(2408, 2410);
    let staged = save();
    assert_eq!(get(9), 2.);
    assert_eq!(get(6), 0.);
    for (to, choice) in [(2409, 1.), (2410, 2.)] {
        assert_eq!(resume(&staged, 53), 1);
        join(2408, to);
        touch(2411);
        assert_eq!(get(6), choice);
        let sent = save();
        court_reset();
        assert_eq!(resume(&sent, 53), 1);
        visit(55);
        touch(2412);
        assert_eq!(
            get(7),
            0.,
            "the girl cannot hold a sheet still at the court"
        );
        tick(1500);
        touch(2412);
        assert_eq!(get(7), 1.);
        visit(63);
        touch(2413);
        assert_eq!(get(8), 1.);
        visit(53);
    }
}
#[test]
fn the_only_printed_sheet_rolls_through_the_pressroom_and_resumes_on_the_same_wire() {
    use ninth_bell::circles::fraud::side::backcourt::{court_clip, court_wire_y};
    clean_pull();
    join(2408, 2409);
    touch(2411);
    let start = court_clip(0);
    tick(780);
    let x = court_clip(0);
    assert!(x > 54. * 960. && x < 55. * 960.);
    assert!(court_wire_y(x) > court_wire_y(start) && court_clip(1) > 0.);
    let record = save();
    tick(26);
    let later = court_clip(0);
    assert_eq!(resume(&record, 54), 1);
    tick(26);
    assert_eq!(court_clip(0), later);
    visit(63);
    touch(2413);
    assert_eq!(court_clip(2), 0.);
    tick(1500);
    visit(55);
    touch(2412);
    assert_eq!(get(7), 1.);
    assert_eq!(court_clip(2), 0.);
    visit(63);
    touch(2413);
    assert_eq!(court_clip(2), 1.);
}
#[test]
fn lifting_the_sponge_breaks_actual_contact_and_cancel_preserves_the_last_pulled_edge() {
    signed();
    join(2403, 2404);
    join(2403, 2405);
    tick(2);
    let near = get(12);
    let high = get(23);
    assert!(near > high + 0.4);
    grip(2403);
    drag_to(164., 382.);
    tick(90);
    assert_eq!(get(12), near);
    cancel();
    tick(60);
    assert!(get(23) > high + 0.05);
    move_to(2407, 251., 367.);
    let partial = save();
    grip(2407);
    drag_to(277., 367.);
    cancel();
    assert_eq!(get(4), partial[4]);
    assert_eq!(resume(&partial, 53), 1);
    let mut bad = partial;
    bad[6] = 2.;
    assert_eq!(resume(&bad, 53), 0);
    assert!(get(4) > 0.4 && get(4) < 0.6);
}

#[test]
fn cancelling_or_reopening_a_held_heel_keeps_water_that_has_already_wicked_across_the_sheet() {
    signed();
    join(2403, 2404);
    join(2403, 2405);
    grip(2406);
    drag_to(195., 376.7);
    tick(190);
    let water = get(21);
    let while_held = save();
    assert!(water > 0.48);
    assert!(get(3) > 0.6);
    cancel();
    assert_eq!(get(21), water);
    assert!(get(3) < 0.2);
    court_reset();
    assert_eq!(resume(&while_held, 53), 1);
    assert_eq!(get(21), water);
    assert!(get(3) < 0.2);
}
