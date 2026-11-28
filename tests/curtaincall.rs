#[path = "curtaincall/actions.rs"]
mod actions;
use actions::{dock, item, moments, offer, pick, reload, room, seen, slide, time, touch};
use ninth_bell::circles::violence::side::curtaincall::{
    curtain_get as f, curtain_reset, curtain_step,
};
use ninth_bell::{cancel, drag_to, prop};

#[test]
fn the_lamp_at_two_real_footings_sees_the_same_arrested_frame_from_opposite_sides() {
    curtain_reset();
    room(47, 22.);
    touch(2302);
    assert_eq!(f(1), 0.);
    room(46, 842.);
    slide(2300, 790., 385.);
    assert!(f(18) < 0. && f(19) > 7.);
    curtain_step(0., 0, 0);
    touch(2301);
    assert_eq!(f(1), 0.);
    room(46, 297.);
    touch(2301);
    assert_eq!(f(1), 0.);
    room(47, 22.);
    touch(2302);
    assert_eq!(f(1), 2.);
    let frame = moments();
    assert_eq!(reload(frame, 46), 0);
    assert_eq!(reload(frame, 47), 1);
    room(46, 842.);
    touch(2301);
    assert_eq!(f(1), 3.);
    assert_eq!(
        f(0),
        1.,
        "the drum must hold its instant between two actual crossings"
    );
}
#[test]
fn the_oversweeping_wood_hits_the_cheek_and_a_shipped_handle_passes_through_it() {
    seen();
    slide(2306, 147., 464.);
    time(170);
    assert!(f(6) > 0.20 && f(6) < 0.60 && f(10) == 1.);
    assert_eq!(f(23), 0.);
    slide(2305, 85., 444.);
    slide(2306, 147., 464.);
    time(170);
    assert_eq!(f(23), 1.);
    offer();
    assert_eq!((f(14), f(9)), (1., 0.));
    room(48, 626.);
    assert_eq!(prop(item(2314), 6), 0.);
    curtain_step(0., 1, 1);
    touch(2314);
    assert_eq!(f(15), 1.);
}
#[test]
fn moving_the_load_to_either_unsupported_end_tips_it_the_corresponding_way() {
    for (x, direction, mask) in [(160., 1., 1.), (222., -1., 2.)] {
        seen();
        dock(2307, 2308);
        slide(2309, x, 456.);
        assert_eq!(f(22), mask);
        dock(2310, 2311);
        time(113);
        assert!(direction * f(12) > 0.04 && f(13) == 1. && f(14) == 0.);
        let s = moments();
        assert_eq!(reload(s, 47), 1);
        time(120);
        assert_eq!((f(14), f(11)), (0., 0.));
        slide(2309, 191., 456.);
        assert_eq!(f(22), 3.);
        offer();
        assert_eq!((f(14), f(12)), (2., 0.));
    }
}
#[test]
fn cancelling_a_lid_and_reopening_a_partly_carried_test_board_preserves_the_real_supports() {
    seen();
    dock(2307, 2308);
    pick(2309);
    drag_to(191., 456.);
    assert_eq!(moments()[9], 0.);
    cancel();
    assert_eq!(f(9), 0.);
    slide(2309, 191., 456.);
    dock(2310, 2311);
    time(66);
    let before = moments();
    assert!(before[11] > 0.2 && before[14] == 0.);
    assert_eq!(reload(before, 47), 1);
    time(170);
    assert_eq!((f(14), f(8), f(9)), (2., 1., 191.));
}
#[test]
fn forged_support_or_a_future_witness_cannot_replace_an_existing_checkpoint() {
    seen();
    let baseline = moments();
    let mut changed = baseline;
    changed[9] = 191.;
    assert_eq!(reload(changed, 47), 0);
    assert_eq!(moments(), baseline);
    changed = baseline;
    changed[15] = 1.;
    assert_eq!(reload(changed, 48), 0);
    assert_eq!(reload(baseline, 46), 0);
    assert_eq!(moments(), baseline);
}
