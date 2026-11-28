use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin_width, load_commit, load_value, meter, prop,
    release, reset, save, save_len, step,
};

fn move_to(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}

fn settle() {
    for _ in 0..160 { step(1. / 60.); }
}

fn empty_scale() {
    reset(21);
    move_to(3, 290., 405.);
    move_to(0, 375., 326.);
    move_to(1, 571., 326.);
    move_to(2, 481.4, 285.);
    settle();
    assert_eq!(meter(8), 1.);
}

fn load_pans() {
    move_to(3, prop(0, 1), prop(0, 2) + 14.);
    move_to(4, prop(1, 1), prop(1, 2) + 14.);
}

fn record() -> Vec<f32> { (0..save_len()).map(|i| save(i)).collect() }

fn restore(data: &[f32]) -> u32 {
    assert_eq!(load_begin_width(21, data.len() as u32), 1);
    for (i, val) in data.iter().enumerate() { assert_eq!(load_value(i as u32, *val), 1); }
    load_commit()
}

#[test]
fn a_biased_beam_reveals_the_real_second_account_but_cannot_weigh_its_owner() {
    for (control, x) in [(2, 433.), (0, 423.)] {
        empty_scale();
        move_to(control, x, 310.);
        load_pans();
        settle();
        assert!(meter(12) > 0.8 && prop(5, 6) == 1.);
        assert_eq!([meter(8), meter(13)], [1., 0.]);
        assert!((prop(5, 1) - (prop(3, 1) - 12. - 38. * meter(12))).abs() < 0.001);
        assert_eq!(prop(5, 2), prop(3, 2) + 7.);
        let drive = meter(11);
        inspect(5);
        assert_eq!(meter(3), 0.);
        assert_eq!(meter(11), drive, "reading a biased scale arrested the porters");
        move_to(control, if control == 2 { 481.4 } else { 375. }, 310.);
        inspect(5);
        assert_eq!(meter(3), 0., "the beam had not settled from the false position");
        settle();
        inspect(5);
        assert_eq!([meter(13), meter(3), meter(11)], [1., 1., 0.]);
    }
}

#[test]
fn a_matched_short_arm_can_weigh_both_loads_and_the_observation_survives_moving_the_pans() {
    empty_scale();
    move_to(0, 423., 326.);
    move_to(1, 523., 326.);
    load_pans();
    grab(2);
    settle();
    assert_eq!(meter(13), 0., "the hand still bears on the balance");
    release();
    settle();
    assert_eq!(meter(13), 1.);
    assert_eq!(prop(3, 2) + 14., prop(0, 2) + 13.);
    assert_eq!(prop(4, 2) + 17., prop(1, 2) + 13.);
    let before = record();
    grab(3);
    assert_eq!([prop(5, 5), prop(5, 6)], [0., 0.]);
    cancel();
    assert_eq!(record(), before);
    move_to(4, 683., 402.);
    settle();
    assert_eq!([prop(4, 2), meter(12), meter(13)], [402., 0., 1.]);
    let retained = record();
    reset(21);
    assert_eq!(restore(&retained), 1);
    move_to(1, 588., 326.);
    load_pans();
    settle();
    assert_eq!(meter(14), 0.);
    inspect(5);
    assert_eq!(meter(3), 1., "the earlier honest comparison was forgotten");
}

#[test]
fn historic_paid_receipts_survive_while_a_skewed_unread_return_keeps_its_open_drawer_only() {
    let old = [0.1, 1., 0.2, 1., 1., 1., 0.25, 1., -15., 0., 0.];
    reset(21);
    for n in [8, 11] {
        assert_eq!(restore(&old[..n]), 1);
        assert_eq!([meter(3), meter(13), prop(5, 6)], [1., 1., 0.]);
        let mut unread = old;
        unread[7] = 0.;
        assert_eq!(restore(&unread[..n]), 1);
        settle();
        inspect(5);
        assert_eq!([meter(3), meter(13), prop(5, 6)], [0., 0., 1.]);
    }
    let kept = record();
    let mut malformed = kept.clone();
    malformed[5] = 0.;
    malformed[11] = 1.;
    assert_eq!(restore(&malformed), 0);
    assert_eq!(record(), kept, "an invalid history displaced the retained working scale");
}

// The pans hang from a tilted beam. Setting a hook down where it already hangs
// must keep its arm, however often the player picks it up.
#[test]
fn a_hook_set_down_where_it_hangs_keeps_its_arm_on_a_tilted_beam() {
    reset(21);
    assert!(prop(6, 3).abs() > 0.1, "the beam must start tilted");
    for id in [0, 1] {
        let hung = prop(id as u32, 1);
        for _ in 0..5 { move_to(id, prop(id as u32, 1), prop(id as u32, 2)); }
        assert!((prop(id as u32, 1) - hung).abs() < 0.01, "pan {id} crept from {hung} to {}", prop(id as u32, 1));
    }
}
