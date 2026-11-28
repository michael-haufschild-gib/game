use ninth_bell::physics::traverse::{
    actor_board, actor_get, actor_go, actor_reset, actor_tick, guide_get, guide_reset, guide_step,
    ride,
};
use ninth_bell::{
    drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release, reset, save,
    save_len,
};

const DT: f32 = 1. / 60.;
const CAGE: u32 = 24;
const FLAT: u32 = 47;

fn world(scene: u32, local: f32) -> f32 {
    scene as f32 * 960. + local
}
fn reach(scene: u32, local: f32) {
    actor_go(world(scene, local), 423., 0);
    for _ in 0..260 {
        actor_tick(DT);
    }
}
fn restore(scene: u32, fields: &[f32]) {
    assert_eq!(load_begin(scene), 1);
    for (i, value) in fields.iter().enumerate() {
        assert_eq!(load_value(i as u32, *value), 1);
    }
    assert_eq!(load_commit(), 1);
}
fn shift(id: u32, x: f32, y: f32) {
    grab(id as i32);
    assert_eq!(prop(id, 4), 1.);
    drag_to(x, y);
    release();
}
fn aboard(scene: u32, local: f32, with_guide: bool) {
    let x = world(scene, local);
    assert_eq!(actor_board(scene, x), 1);
    for _ in 0..220 {
        actor_tick(DT);
        if with_guide {
            guide_step(DT, x + 12., ride(scene, 3), world(scene, 900.));
        }
    }
    assert_eq!(actor_get(11), (scene + 1) as f32);
    if with_guide {
        assert_eq!(guide_get(11), (scene + 1) as f32);
    }
}
fn haul_cage(from: f32, to: f32) {
    grab(6);
    for i in 1..=60 {
        let y = from + (to - from) * (i as f32 / 60.);
        drag_to(703., y);
        actor_tick(DT);
        guide_step(DT, world(CAGE, 697.), ride(CAGE, 3), world(CAGE, 900.));
    }
    release();
}
#[test]
fn the_rent_wheel_lifts_two_passengers_to_the_reading_ledge_then_lowers_them_without_losing_the_ticket()
 {
    reset(CAGE);
    let low = ride(CAGE, 3);
    grab(6);
    drag_to(703., 316.);
    release();
    assert_eq!(
        ride(CAGE, 3),
        low,
        "The unsecured tail must not move the passengers' rope"
    );
    shift(0, 467., 332.);
    shift(1, 506., 354.);
    shift(2, 522., 390.);
    shift(3, 376., 371.);
    inspect(5);
    assert_eq!(meter(3), 1.);
    shift(6, 703., 398.);
    actor_reset(world(CAGE, 626.), world(CAGE, 900.));
    guide_reset(world(CAGE, 614.), world(CAGE, 900.));
    aboard(CAGE, 683., true);
    haul_cage(398., 340.);
    assert!((actor_get(1) - 363.).abs() < 0.2 && (guide_get(1) - 363.).abs() < 0.2);
    reach(CAGE, 763.);
    assert_eq!(actor_get(11), 0.);
    assert_eq!(actor_get(1), 363.);
    aboard(CAGE, 681., true);
    haul_cage(340., 398.);
    assert!((actor_get(1) - low).abs() < 0.2 && (guide_get(1) - low).abs() < 0.2);
    let fields: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    restore(CAGE, &fields);
    assert_eq!(meter(3), 1.);
    reach(CAGE, 590.);
    assert_eq!(actor_get(1), 423.);
}
#[test]
fn the_earned_traverse_carries_mara_over_the_open_slot_and_brings_her_back_to_the_near_sill() {
    reset(FLAT);
    shift(3, 635., 375.);
    assert!(
        prop(3, 1) < 560.,
        "The pig must still foul the track before rerouting"
    );
    restore(FLAT, &[3., 0., 1., 635., 0.65, 0.98, 1.]);
    shift(3, 507., 375.);
    actor_reset(world(FLAT, 472.), world(FLAT, 911.));
    aboard(FLAT, 508., false);
    let deck_offset = actor_get(0) - ride(FLAT, 1);
    for to in [635., 507.] {
        let from = prop(3, 1);
        grab(3);
        for i in 1..=120 {
            drag_to(from + (to - from) * i as f32 / 120., 375.);
            actor_tick(DT);
        }
        release();
        assert_eq!(actor_get(11), 48.);
        assert!((actor_get(0) - ride(FLAT, 1) - deck_offset).abs() < 0.15);
        assert!((actor_get(1) - ride(FLAT, 3)).abs() < 0.15);
        assert_eq!(meter(3), 1.);
        if to == 635. {
            reach(FLAT, 683.);
            assert_eq!(actor_get(1), 391.);
            aboard(FLAT, 636., false);
        }
    }
    reach(FLAT, 468.);
    assert_eq!(actor_get(11), 0.);
    assert_eq!(actor_get(1), 391.);
}
