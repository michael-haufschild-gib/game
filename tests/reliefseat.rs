#[path = "reliefseat/actions.rs"]
mod actions;
use actions::*;
use ninth_bell::circles::greed::side::reliefseat::{seat_get as f, seat_reset};
use ninth_bell::{cancel, drag_to, prop};
#[test]
fn the_paid_charge_is_good_even_as_the_only_seat_disappears_from_the_public_desk() {
    seat_reset();
    room(24);
    let first = f(23);
    dock(2100, 2111);
    move_to(2101, 764., 305.);
    wait(220);
    assert!(f(23) < first - 82. && f(24) < 370.);
    assert_eq!((f(3), f(4), f(5)), (1., 1., 0.));
    dock(2103, 2104);
    assert_eq!(
        f(6),
        0.,
        "the wedge cannot stop a seat beyond its service heel"
    );
    move_to(2101, 764., 337.);
    wait(160);
    dock(2103, 2104);
    move_to(2105, 891., 399.);
    press(2106);
    assert_eq!(
        f(8),
        0.,
        "Mara still needs to read the blank across the stair"
    );
    room(25);
    press(2102);
    room(24);
    press(2106);
    assert_eq!(f(8), 1.);
}
#[test]
fn a_loose_seat_slips_under_lenas_weight_and_she_recovers_the_standing_rail() {
    landing();
    move_to(2109, 807., 379.);
    assert_eq!(f(31), 0.);
    press(2112);
    wait(272);
    assert!(
        f(14) > 0.02 && f(16) > 5.,
        "the unsupported seat must visibly move under the test load"
    );
    assert_eq!(f(33), 0.);
    wait(240);
    assert_eq!((f(20), f(19), f(25)), (0., 1., 942.));
    dock(2110, 2113);
    press(2112);
    wait(470);
    assert_eq!(f(20), 1.);
}
#[test]
fn both_fittings_hold_through_the_roll_and_the_stick_passes_only_at_the_womens_touch() {
    for route in [1_u8, 2] {
        landing();
        fit(route);
        press(2112);
        wait(220);
        let r = fields();
        assert!(f(21) > 0.8 && f(33) == 0.);
        assert!((f(23) - f(25)).abs() < 0.2);
        assert_eq!(reload(r, 25), 1);
        receive_stick();
        wait(235);
        assert_eq!(f(20), f32::from(route));
        assert_eq!(f(33), 1.);
        if route == 1 {
            assert!(f(27) > 940.);
        } else {
            assert!((f(27) - f(25)).abs() < 19.);
        }
        room(26);
        assert_eq!(prop(item(2116), 5), 1.);
    }
}
fn receive_stick() {
    wait(176);
    assert_eq!(f(33), 0.);
    wait(25);
    assert_eq!(f(33), 1.);
    let a = f(27) - 4.;
    let b = f(28) - 32.;
    assert!((a - f(29)).hypot(b - f(30)) < 8.);
}
#[test]
fn the_staying_upholstery_blocks_the_lower_slot_and_one_removed_peg_cannot_release_the_frame() {
    landing();
    move_to(2109, 905., 379.);
    assert!(f(11) < 0.25);
    move_to(2107, f(23) - 12., f(24) - 36.);
    move_to(2109, 905., 379.);
    assert_eq!(f(31), 0.);
    assert!(f(11) < 0.25);
}
#[test]
fn the_clerks_spare_stool_takes_a_static_weight_but_its_unshod_feet_slide_on_the_roll() {
    pay();
    dock(2118, 2119);
    press(2112);
    wait(270);
    assert!(f(21) > 0.6 && prop(item(2118), 1) > 934.);
    assert_eq!(f(20), 0.);
    wait(200);
    move_to(2118, 888., 399.);
    assert_eq!(
        f(35),
        0.,
        "the stool can be returned to the clerk after a real failed trial"
    );
}
#[test]
fn an_interrupted_wedge_and_impossible_witness_records_leave_the_installed_bench_intact() {
    pay();
    pick(2101);
    drag_to(764., 337.);
    wait(57);
    assert!(f(1) > 0.25);
    let original = fields();
    cancel();
    assert_eq!(fields(), original);
    landing();
    fit(2);
    let seat = fields();
    assert_eq!(reload(seat, 24), 0);
    let mut false_seat = seat;
    false_seat[20] = 2.;
    assert_eq!(reload(false_seat, 25), 0);
    assert_eq!(fields(), seat);
}
