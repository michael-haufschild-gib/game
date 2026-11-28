#[path = "twodoors/operations.rs"]
mod operations;
use ninth_bell::circles::fraud::side::two_doors::{door_read as f, door_reset};
use ninth_bell::{cancel, drag_to, prop};
use operations::{
    blue, both, dated, dock, edges, hold, id, raw, red, restore, room, see, slide, wait,
};

#[test]
fn outward_ink_matches_both_doors_but_only_the_two_different_undersides_fit() {
    door_reset();
    room(53);
    dock(3201, 3202);
    assert_eq!(f(2), 0.);
    assert_eq!(f(28), 1.);
    red();
    let start = f(26);
    wait(1., 0, 0);
    assert!(f(26) > start + 85. && f(26) < start + 95.);
    assert_eq!(f(27), 54. * 960. + 61.);
    let traveling = raw();
    assert_eq!(restore(traveling, 53), 1);
    room(54);
    dock(3204, 3205);
    assert_eq!(f(2), 1.);
    blue();
    wait(12., 0, 0);
    assert_eq!(prop(id(3207), 7), 3.);
    wait(0.2, 1, 0);
    assert_eq!(prop(id(3207), 7), 2.);
}
#[test]
fn a_supported_peel_reveals_two_edges_and_a_straight_rule_does_not_complete_them() {
    both();
    slide(3207, 836., 348.);
    assert!(f(8) > 0.95);
    assert_eq!(f(7), 0.);
    slide(3206, 803., 400.);
    hold(3207);
    drag_to(799., 348.);
    assert!(f(7) > 0.5);
    let dropped = raw();
    assert_eq!(dropped[7], 0.);
    cancel();
    assert_eq!(f(7), 0.);
    slide(3207, 836., 348.);
    see(3210);
    assert_eq!(f(28), 3.);
    slide(3208, 764., 366.);
    see(3210);
    assert_eq!(f(11), 0.);
    slide(3209, 870., 383.);
    see(3210);
    assert_eq!(f(11), 1.);
}
#[test]
fn one_sheet_per_slot_survives_mid_delivery_and_the_homes_receive_independent_bales() {
    both();
    edges();
    see(3211);
    see(3215);
    see(3217);
    assert_eq!(f(28), 7.);
    assert_eq!(f(14), 0.);
    see(3232);
    see(3217);
    assert_eq!(f(14), 2.);
    assert_eq!(f(25), 0.);
    let route = raw();
    let mut swapped = route;
    swapped[25] = 1.;
    assert_eq!(restore(swapped, 55), 0);
    assert_eq!(restore(route, 55), 1);
    room(53);
    see(3216);
    assert_eq!(f(17), 1.);
    assert_eq!(f(13), 0.);
    wait(12., 1, 0);
    assert_eq!([f(3), f(4)], [0., 0.]);
    assert_eq!(f(18), 1.);
}
#[test]
fn dated_notice_retains_the_torn_original_and_rejects_backdating_without_posting_slips() {
    both();
    edges();
    see(3212);
    slide(3213, 881., 357.);
    see(3214);
    assert_eq!(f(17), 0.);
    see(3219);
    slide(3213, 865., 357.);
    see(3214);
    assert_eq!(f(28), 4.);
    assert_eq!(f(17), 0.);
    slide(3213, 881., 357.);
    see(3214);
    wait(5., 1, 0);
    assert_eq!(
        [f(16), f(17), f(14), f(3), f(4), f(18)],
        [1., 1., 0., 1., 1., 1.]
    );
}
#[test]
fn each_presence_prints_with_either_deliberate_open_fate_or_unwitnessed_crossing_text() {
    for (a, b) in [(3222, 3223), (3223, 3222), (3223, 3223), (3222, 3222)] {
        dated();
        wait(0.1, 1, 1);
        room(60);
        dock(3220, 3229);
        assert_eq!(f(20), 0.);
        dock(3220, 3228);
        dock(3221, 3229);
        dock(3226, 3224);
        dock(b, 3225);
        see(3227);
        assert_eq!(f(23), 2.);
        assert_eq!(f(24), 0.);
        assert_eq!(f(28), 6.);
        let rough = raw();
        assert_eq!(restore(rough, 59), 0);
        assert_eq!(restore(rough, 60), 1);
        dock(a, 3224);
        see(3227);
        assert_eq!(f(24), 1.);
        assert_eq!([f(21), f(22)], [f32::from(a - 3221), f32::from(b - 3221)]);
        room(63);
        assert_eq!(prop(id(3230), 5), 1.);
    }
}

#[test]
fn a_hurried_printer_can_leave_both_fates_unassigned_using_only_the_two_actual_presence_slips() {
    dated();
    wait(0.1, 1, 1);
    room(60);
    dock(3220, 3228);
    dock(3221, 3229);
    see(3227);
    assert_eq!([f(20), f(21), f(22), f(23), f(24)], [3., 2., 2., 3., 1.]);
    let paper = raw();
    assert_eq!(restore(paper, 60), 1);
    room(63);
    assert_eq!(prop(id(3230), 5), 1.);
}
