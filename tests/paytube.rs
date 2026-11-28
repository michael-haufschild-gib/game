#[path = "paytube/actions.rs"]
mod actions;
use actions::{
    held, launch, marks, offer, part, record, reopen, resend, returned_knocks, room, see, seed,
    slide, wait,
};
use ninth_bell::circles::greed::side::paytube::{paytube_get as f, paytube_reset, paytube_step};
use ninth_bell::{cancel, drag_to, prop, release};
#[test]
fn one_private_coin_moves_two_witnesses_while_tin_returns_to_the_reject_pocket() {
    seed();
    offer(2700, 2702);
    let mut sounds = Vec::new();
    let mut sequence = 0;
    for tick in 0..540 {
        paytube_step(1. / 120., 1, 25);
        if f(15) as u32 != sequence {
            sequence = f(15) as u32;
            sounds.push((tick, f(16), f(17)));
        }
    }
    assert_eq!(sounds.len(), 2);
    assert_eq!([sounds[0].1, sounds[1].1], [1., 2.]);
    assert!(sounds[1].0 > sounds[0].0 + 80 && sounds[0].2 > 0.2);
    assert_eq!(f(22), 2.);
    launch(2701);
    assert_eq!(f(25), 3.);
    assert_eq!(f(22), 2.);
    assert_eq!(f(2), 4.);
    see(2708);
    assert_eq!(f(3), 0.);
}
#[test]
fn moving_one_felt_between_two_impact_surfaces_attenuates_only_its_own_knock() {
    seed();
    launch(2700);
    offer(2703, 2705);
    let oak = returned_knocks();
    offer(2703, 2706);
    let brass = returned_knocks();
    assert!(oak[0] > 0. && oak[0] < brass[0] * 0.12);
    assert!(brass[1] > 0. && brass[1] < oak[1] * 0.12);
    room(25);
    offer(2701, 2702);
    for _ in 0..540 {
        paytube_step(1. / 120., 1, 25);
        if f(25) != 1. {
            break;
        }
    }
    assert_eq!(f(25), 3.);
    assert!(
        f(32) > 0.15 && f(14) < 0.001,
        "The dissimilar tin race must leave the private drawer nib quiet"
    );
}
#[test]
fn felt_inside_the_throat_holds_the_same_copper_until_the_hand_withdraws_it() {
    seed();
    room(26);
    offer(2703, 2707);
    launch(2700);
    assert_eq!(f(22), 5.);
    let before = f(20);
    wait(26, 3.);
    assert_eq!(f(20), before);
    let jam = record();
    assert_eq!(reopen(jam, 26), 1);
    held(2703);
    drag_to(18., 370.);
    cancel();
    wait(26, 0.4);
    assert_eq!(f(22), 5.);
    offer(2703, 2705);
    wait(26, 3.);
    assert_eq!(f(22), 2.);
    assert!(f(20) > before);
    resend(2700);
    assert_eq!(f(2) as u8 & 3, 1);
}
#[test]
fn the_cashier_pays_from_her_own_piece_and_the_second_stair_wick_is_physical() {
    marks();
    see(2708);
    assert_eq!(f(3), 1.);
    offer(2700, 2708);
    assert_eq!(f(4), 1.);
    assert_eq!(prop(part(2700), 5), 0.);
    let resolved = record();
    assert_eq!(reopen(resolved, 25), 0);
    assert_eq!(reopen(resolved, 26), 1);
    room(29);
    wait(29, 0.1);
    see(2712);
    assert_eq!(f(10), 0.);
    slide(2714, 700., 390.);
    assert_eq!(f(10), 0.);
    offer(2714, 2712);
    assert_eq!(f(10), 1.);
    wait(29, 1.2);
    assert!(f(29) > 0.1 && f(29) < 1.);
    assert_copper_record();
}
fn assert_copper_record() {
    let public = record();
    let mut lie = public;
    lie[4] = 2.;
    assert_eq!(reopen(lie, 29), 0);
    assert_eq!(f(4), 1.);
    paytube_reset();
    assert_eq!(reopen(public, 29), 1);
    assert_eq!(f(10), 1.);
}
#[test]
fn the_unhooded_wick_dies_in_the_open_jamb_and_the_protected_flame_can_be_carried_downstairs() {
    marks();
    see(2708);
    held(2709);
    drag_to(156., 351.);
    wait(26, 1.);
    drag_to(213., 360.);
    release();
    assert_eq!(f(6), 0.);
    assert_eq!(f(4), 0.);
    assert_eq!(prop(part(2709), 1), 203.);
    let dark = record();
    assert_eq!(reopen(dark, 26), 1);
    offer(2709, 2711);
    assert_eq!(f(6), 1.);
    held(2709);
    drag_to(156., 351.);
    wait(26, 0.8);
    cancel();
    assert_eq!(f(6), 0.);
    offer(2709, 2711);
    offer(2710, 2709);
    held(2709);
    drag_to(156., 351.);
    wait(26, 1.);
    drag_to(213., 360.);
    release();
    assert_eq!(f(4), 2.);
    assert_eq!(f(22), 2.);
    room(29);
    wait(29, 0.25);
    slide(2712, 754., 379.);
    assert_eq!(f(10), 1.);
    assert_eq!(f(9), 1.);
}
