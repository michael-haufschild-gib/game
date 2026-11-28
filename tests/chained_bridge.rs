use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_restore, actor_tick, bridge_heel, guide_get,
    guide_reset, guide_step,
};
use ninth_bell::{
    drag_to, grab, inspect, load_begin_width, load_commit, load_value, meter, prop, release, reset,
    step,
};
const X: f32 = 27. * 960.;
const LIMIT: f32 = X + 935.;
const DT: f32 = 1. / 60.;
fn move_to(i: i32, x: f32, y: f32) {
    grab(i);
    drag_to(x, y);
    release();
}
fn walk(x: f32, guide: f32, frames: u32) {
    actor_go(X + x, 397., 0);
    for _ in 0..frames {
        step(DT);
        actor_tick(DT);
        guide_step(DT, X + guide, 397., LIMIT);
    }
}
fn start() {
    reset(27);
    actor_reset(X + 279., LIMIT);
    guide_reset(X + 269., LIMIT);
}
fn prepare() {
    move_to(0, 293., 370.);
    move_to(1, 584., 385.);
    move_to(2, 566., 397.);
}
fn restore(data: &[f32]) -> bool {
    if load_begin_width(27, data.len() as u32) != 1 {
        return false;
    }
    for (i, v) in data.iter().enumerate() {
        assert_eq!(load_value(i as u32, *v), 1);
    }
    load_commit() == 1
}
#[test]
fn both_feet_load_their_actual_leaf_and_the_catch_floor_allows_two_exits() {
    start();
    walk(535., 270., 260);
    assert!(
        (actor_get(0) - X - 535.).abs() < 2. && actor_get(11) == 28.,
        "Mara failed to take the left deck at {}",
        actor_get(0) - X
    );
    let unaccompanied = meter(4);
    walk(535., 535., 240);
    assert_eq!(guide_get(11), 28.);
    assert!(
        meter(4) > unaccompanied + 0.035,
        "a second body on the nose failed to turn the hinge"
    );
    walk(645., 645., 180);
    let far = 397. + (645. - 709.) * meter(5).tan();
    assert!((actor_get(1) - far).abs() < 0.7 && (guide_get(1) - far).abs() < 0.7);
    for bank in [278., 735.] {
        actor_restore(X + 530., 470., LIMIT);
        walk(bank, 645., 520);
        assert!((actor_get(0) - X - bank).abs() < 2. && actor_get(1) < 431.);
    }
}
#[test]
fn a_summons_has_no_weight_until_silvios_feet_arrive_and_trolley_load_is_distinct_from_proof() {
    start();
    prepare();
    inspect(8);
    assert_eq!(bridge_heel(), 322.);
    move_to(4, 618., 357.);
    assert_eq!(meter(7), 0.);
    walk(390., 322., 240);
    assert_eq!(meter(11), 1., "Silvio must plant his feet on the heel");
    move_to(4, 618., 357.);
    assert_eq!(meter(7), 1.);
    move_to(5, 716., 350.);
    assert_eq!(prop(6, 6), 0.);
    move_to(1, 728., 385.);
    move_to(5, 716., 350.);
    inspect(6);
    assert_eq!(meter(3), 1.);
    assert_eq!(meter(12), 0.);
    move_to(3, 748., 373.);
    assert_eq!(meter(12), 2.);
    move_to(1, 354., 380.);
    assert_eq!(prop(1, 1), 354.);
    move_to(1, 727., 390.);
    assert_eq!(prop(1, 1), 727.);
    assert_eq!(prop(3, 6), 0.);
}
#[test]
fn historic_receipts_recover_passage_and_incomplete_and_forged_records_remain_distinct() {
    start();
    assert!(restore(&[1., 1., 1., 1., 0.62, 0., 1., 1.]));
    assert!(meter(3) == 1. && meter(7) == 1. && meter(12) == 1.);
    let mut current: Vec<_> = (0..ninth_bell::save_len())
        .map(|i| ninth_bell::save(i))
        .collect();
    current[10] = 0.;
    assert!(!restore(&current));
    assert_eq!(meter(3), 1.);
    assert!(restore(&[0., 0.2, 0., 0., 0., 0.09, 0., 0.]));
    assert!(meter(3) == 0. && meter(12) == 0. && (prop(1, 1) - 400.).abs() < 0.01);
    assert!(!restore(&[1., 1., 0., 1., 0.62, 0., 1., 1.]));
    assert_eq!(meter(7), 0.);
}
