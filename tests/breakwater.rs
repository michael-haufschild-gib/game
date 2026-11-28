use ninth_bell::circles::treachery::side::breakwater::{
    breakwater_load_begin, breakwater_load_end, breakwater_load_value, breakwater_read as state,
    breakwater_reset, breakwater_step,
};
use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_tick, guide_get, guide_reset, guide_step,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, visit};

const ORIGIN: f32 = 59. * 960.;
const LIMIT: f32 = ORIGIN + 959.;
const DT: f32 = 1. / 60.;
fn room(x: f32) {
    breakwater_reset(0);
    assert_eq!(visit(59), 1);
    actor_reset(ORIGIN + x, LIMIT);
    guide_reset(ORIGIN + 676., LIMIT);
}
fn fitting(k: u16) -> u32 {
    (0..count())
        .find(|id| prop(*id, 0) == f32::from(k))
        .unwrap_or_else(|| panic!("missing fitting {k}"))
}
fn touch(k: u16) {
    inspect(fitting(k) as i32);
}
fn shift(k: u16, x: f32, y: f32) {
    let id = fitting(k);
    grab(id as i32);
    assert_eq!(prop(id, 4), 1.);
    drag_to(x, y);
    release();
}
fn carry(a: u16, b: u16) {
    let to = fitting(b);
    shift(a, prop(to, 1), prop(to, 2));
}
fn advance(n: u32) {
    for _ in 0..n {
        actor_tick(DT);
        guide_step(DT, ORIGIN + state(16), 423., LIMIT);
        breakwater_step(DT, 0.);
    }
}
fn save() -> [f32; 15] {
    std::array::from_fn(|i| state(i as u32))
}
fn restore(record: &[f32; 15], scene: u32) -> u32 {
    breakwater_load_begin();
    for (i, number) in record.iter().enumerate() {
        assert_eq!(breakwater_load_value(i, *number), 1);
    }
    breakwater_load_end(scene)
}
fn first() {
    touch(1309);
    touch(1309);
    assert_eq!(
        state(0),
        1.,
        "the near turn cannot release the farther load"
    );
    advance(160);
    assert!((guide_get(0) - ORIGIN - 773.).abs() < 1.);
    assert!((state(8) - 763.).abs() < 1.);
}
#[test]
fn lifting_one_practice_runner_releases_its_frost_before_the_two_turns() {
    room(675.);
    assert_eq!(visit(56), 1);
    let runner = fitting(1316);
    let low = prop(runner, 2);
    grab(runner as i32);
    drag_to(188., 351.);
    assert!((low - prop(runner, 2) - 27.).abs() < 0.01);
    release();
    ninth_bell::step(0.10);
    assert!(prop(runner, 2) > low - 27. && prop(runner, 2) < low);
    for _ in 0..70 {
        ninth_bell::step(DT);
    }
    assert_eq!(prop(runner, 2), low);
    assert_eq!(state(7), 0.);
}
#[test]
fn removing_a_real_foot_relaxes_the_long_leaf_before_the_loaded_stock_arrives() {
    room(814.);
    advance(60);
    assert!((0.85..0.95).contains(&state(20)));
    assert!(state(13) > 9. && actor_get(1) > 432.);
    assert_eq!(state(23), 1.);
    actor_go(ORIGIN + 675., 423., 0);
    advance(180);
    assert!(state(13) < 0.1 && state(7) == 0.);
    first();
    touch(1315);
    advance(150);
    assert_eq!(state(0), 0.);
    assert!((state(8) - 676.).abs() < 1.);
}
fn assert_catch() {
    let mut tones = Vec::new();
    for _ in 0..180 {
        advance(1);
        let f = state(23) as u32;
        if tones.last() != Some(&f) {
            tones.push(f);
        }
    }
    assert!(
        tones.ends_with(&[2, 3]),
        "tones {tones:?}, stock {}",
        state(8)
    );
    assert!(guide_get(1) > 466. && state(9) > 466.);
    assert_eq!(actor_get(1), 423.);
}
#[test]
fn two_turns_drop_the_sledge_onto_the_net_and_the_near_purchase_can_recover_both_people() {
    room(650.);
    first();
    touch(1309);
    assert_catch();
    let lodged = save();
    let mut invalid = lodged;
    invalid[5] = 2.;
    assert_eq!(restore(&invalid, 59), 0);
    assert_eq!(save(), lodged);
    assert_eq!(restore(&lodged, 58), 0);
    assert_eq!(restore(&lodged, 59), 1);
    carry(1302, 1303);
    assert_eq!(state(1), 0.);
    touch(1311);
    assert_eq!(state(4), 0.);
    touch(1310);
    touch(1311);
    advance(10);
    assert!(state(9) > 424. && state(9) < lodged[9]);
    advance(220);
    assert!((state(8) - 676.).abs() < 1. && (guide_get(0) - ORIGIN - 676.).abs() < 1.);
    carry(1302, 1303);
    first();
    touch(1309);
    advance(200);
    assert_eq!(state(5), 1.);
    assert_eq!(state(6), 1.);
    actor_go(ORIGIN + 900., 423., 0);
    advance(200);
    assert!((actor_get(0) - ORIGIN - 900.).abs() < 1.);
}
#[test]
fn empty_lid_can_be_reclaimed_and_only_a_committed_ratchet_can_release_its_intact_alternative() {
    room(655.);
    carry(1302, 1303);
    assert_eq!(state(1), 1.);
    shift(1302, 654., 398.);
    assert_eq!(state(1), 0.);
    carry(1304, 1305);
    carry(1306, 1307);
    let drum = fitting(1308);
    grab(drum as i32);
    drag_to(915., 382.);
    assert!(state(18) > 0.99 && save()[3] == 0.);
    cancel();
    assert_eq!(state(18), 0.);
    shift(1308, 915., 382.);
    first();
    touch(1309);
    advance(220);
    assert_eq!(state(5), 2.);
    assert_eq!(state(1), 0.);
    assert_eq!(state(6), 0.);
    let saved = save();
    assert_eq!(restore(&saved, 60), 1);
    assert_eq!(save(), saved);
}

#[test]
fn standing_with_silvio_over_the_excavation_takes_both_live_bodies_into_the_catching_net() {
    room(814.);
    advance(60);
    first();
    touch(1309);
    let mut falling_together = false;
    for _ in 0..160 {
        advance(1);
        falling_together |=
            actor_get(4) == 4. && guide_get(4) == 4. && actor_get(3) > 0. && guide_get(3) > 0.;
    }
    assert!(falling_together);
    assert!(actor_get(1) > 475. && guide_get(1) > 466. && state(6) == 1.);
}

#[test]
fn the_far_landing_uses_only_the_tension_that_was_actually_left_on_the_ratchet() {
    room(650.);
    carry(1304, 1305);
    carry(1306, 1307);
    shift(1308, 902., 382.);
    first();
    touch(1309);
    grab(fitting(1308) as i32);
    drag_to(915., 382.);
    advance(200);
    assert!((guide_get(0) - ORIGIN - 905.).abs() < 1.);
    assert_eq!(state(5), 0.);
    let record = save();
    assert!(record[3] < 0.74);
    cancel();
    assert_eq!(restore(&record, 60), 1);
    advance(10);
    assert_eq!(state(5), 0.);
    shift(1308, 915., 382.);
    advance(2);
    assert_eq!(state(5), 2.);
}
