use ninth_bell::circles::violence::side::woodland::{
    woodland_boards, woodland_branch, woodland_lamp, woodland_load_begin, woodland_load_end,
    woodland_load_value, woodland_read as read, woodland_reset, woodland_saved, woodland_step,
    woodland_wake,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, visit};
fn item(k: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(k))
        .unwrap_or_else(|| panic!("missing {k}"))
}
fn drag(k: u16, x: f32, y: f32) {
    let i = item(k);
    grab(i as i32);
    assert_eq!(prop(i, 4), 1.);
    drag_to(x, y);
}
fn place(k: u16, x: f32, y: f32) {
    drag(k, x, y);
    release();
}
fn touch(k: u16) {
    inspect(item(k) as i32);
}
fn step(n: u32) {
    for _ in 0..n {
        woodland_step(1. / 60.);
    }
}
fn soak(x: f32) {
    woodland_wake(42. * 960. + x, 18.);
}
fn snare(bank: u32) {
    woodland_reset();
    assert_eq!(visit(42), 1);
    let peg = item(1501 + bank as u16);
    place(1500, prop(peg, 1), prop(peg, 2));
    soak(if bank == 0 { 155. } else { 229. });
    step(150);
    assert_eq!(read(1), bank as f32 + 1.);
}
fn sight() {
    assert_eq!(visit(43), 1);
    woodland_lamp(401.);
    let lit = read(9);
    place(1503, lit, 386.);
    touch(1504);
    assert_eq!(read(3), 1.);
}
fn reopen(saved: [f32; 9], front: u32, route: u32) -> u32 {
    woodland_load_begin();
    for (i, v) in saved.into_iter().enumerate() {
        assert_eq!(woodland_load_value(i, v), 1);
    }
    woodland_load_end(front, route)
}
#[test]
fn the_nearest_willow_turns_first_and_a_snare_on_the_other_bank_cannot_take_the_wrong_sweep() {
    woodland_reset();
    visit(42);
    place(1500, 141., 391.);
    soak(229.);
    step(6);
    assert!(woodland_branch(42, 0, 0) > 0.);
    assert_eq!(woodland_branch(42, 1, 0), 0.);
    step(24);
    assert!(woodland_branch(42, 1, 0) < 0.);
    assert_eq!(read(1), 0.);
    step(240);
    soak(155.);
    step(150);
    assert_eq!(read(1), 1.);
    assert!(woodland_branch(42, 0, 0) < -0.18);
    assert!(woodland_branch(43, 0, 0) < -0.16);
    assert_eq!(woodland_branch(45, 0, 0), 0.);
}
#[test]
fn a_loop_held_in_mar_as_hand_cannot_snare_the_old_peg_and_cancel_restores_the_waiting_rope() {
    woodland_reset();
    visit(42);
    place(1500, 248., 391.);
    drag(1500, 145., 367.);
    soak(232.);
    step(90);
    assert_eq!(read(1), 0.);
    cancel();
    assert_eq!(read(0), 2.);
    soak(232.);
    step(110);
    assert_eq!(read(1), 2.);
}
#[test]
fn the_existing_lamp_moves_the_claw_off_its_opposing_print_without_changing_the_calibrated_machine()
{
    for bank in [0, 1] {
        snare(bank);
        visit(43);
        let machine_before = [prop(0, 1), prop(1, 1), prop(2, 1), prop(8, 2)];
        woodland_lamp(306.);
        let first = read(9);
        place(1503, first, 386.);
        woodland_lamp(475.);
        touch(1504);
        assert_eq!(read(3), 0.);
        assert!(first - read(9) > 70.);
        place(1503, read(9), 386.);
        touch(1504);
        assert_eq!(read(3), 1.);
        assert_eq!(
            [prop(0, 1), prop(1, 1), prop(2, 1), prop(8, 2)],
            machine_before
        );
    }
}
#[test]
fn both_original_decisions_transfer_different_loads_and_the_live_bird_only_lands_after_both_boards()
{
    for (road, wrong, right) in [(1, 887., 828.), (2, 828., 888.)] {
        snare(1);
        sight();
        visit(48);
        woodland_boards(1, road);
        place(1505, right, 404.);
        step(90);
        touch(1506);
        assert_eq!(read(5), 0.);
        woodland_boards(3, road);
        place(1505, wrong, 404.);
        step(180);
        touch(1506);
        assert!(read(6).abs() > 0.2);
        assert_eq!(read(5), 0.);
        place(1505, right, 404.);
        step(150);
        touch(1506);
        assert_eq!(read(5), road as f32);
        step(40);
        let saved = std::array::from_fn(|i| woodland_saved(i as u32));
        assert_eq!(reopen(saved, 48, 3 - road), 0);
        assert_eq!(reopen(saved, 42, road), 0);
        woodland_reset();
        assert_eq!(reopen(saved, 48, road), 1);
        assert_eq!(read(8), saved[8]);
        step(330);
        assert_eq!(read(8), 5.);
        assert_eq!(read(5), road as f32);
    }
}
