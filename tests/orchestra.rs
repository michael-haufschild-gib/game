use ninth_bell::circles::limbo::side::orchestra::{
    orchestra_floor, orchestra_get, orchestra_restore, orchestra_step,
};
use ninth_bell::physics::traverse::{actor_get, actor_go, actor_reset, actor_restore, actor_tick};
const ORIGIN: f32 = 6. * 960.;
const END: f32 = ORIGIN + 950.;
fn turn(seconds: f32, aim: f32, wedge: u32) {
    for _ in 0..(seconds * 120.) as u32 {
        orchestra_step(1. / 120., aim, wedge);
    }
}
fn walk(local: f32, y: f32) -> Vec<u32> {
    actor_go(ORIGIN + local, y, 0);
    let mut states = Vec::new();
    for _ in 0..600 {
        actor_tick(1. / 120.);
        states.push(actor_get(4) as u32);
        if (actor_get(0) - ORIGIN - local).abs() < 0.2 && (actor_get(1) - y).abs() < 0.5 {
            break;
        }
    }
    states
}
#[test]
fn a_partial_pull_exposes_individual_folds_then_the_unpropped_load_drops() {
    orchestra_restore(0, -1., 0., 0.);
    turn(0.4, 0.64, 1);
    let lift = orchestra_get(0);
    assert!((0.15..0.64).contains(&lift));
    assert!(orchestra_get(7) > orchestra_get(12));
    assert!(orchestra_get(5) < 414.);
    assert_eq!(orchestra_get(2), 0.);
    turn(2.2, -1., 0);
    assert_eq!(orchestra_get(0), 0.);
    assert!(orchestra_get(3) < 0.01);
    turn(2., 1., 1);
    assert_eq!(orchestra_get(2), 1.);
    turn(1.5, -1., 0);
    assert!(orchestra_get(5) < 350.);
    assert!((7..=24).all(|key| orchestra_get(key) > 0.98));
    turn(2., 0., 0);
    assert_eq!(orchestra_get(6), 1.);
    assert!(orchestra_get(3) > 0.98);
}
#[test]
fn workers_cross_the_closed_tread_then_reach_both_banks_from_the_open_catch() {
    orchestra_restore(0, -1., 0., 0.);
    let wx = ORIGIN + 777.;
    assert!((orchestra_floor(wx, 414.) - 416.).abs() < 0.01);
    actor_reset(ORIGIN + 727., END);
    let modes = walk(853., 409.);
    assert!(modes.iter().all(|mode| *mode <= 2));
    assert!((actor_get(0) - ORIGIN - 853.).abs() < 0.3);
    orchestra_restore(1, -1., 0., 0.);
    assert_eq!(orchestra_floor(wx, 390.), -1.);
    for (edge, bank, y) in [(790., 854., 409.), (759., 728., 423.)] {
        actor_restore(ORIGIN + edge, 473., END);
        let modes = walk(bank, y);
        assert!(modes.contains(&5) || modes.contains(&6));
        assert!((actor_get(1) - y).abs() < 0.01);
    }
    orchestra_restore(4, -1., 0., 0.);
    actor_restore(wx, 473., END);
    assert_eq!(actor_get(1), 473.);
    assert_eq!(orchestra_floor(wx, 473.), -1.);
    assert!((orchestra_floor(wx, 390.) - 416.).abs() < 0.01);
}
#[test]
fn historical_and_interrupted_performances_restore_the_correct_supported_weight() {
    for beat in [1, 2, 3] {
        orchestra_restore(beat, f32::NAN, 0., 0.);
        assert_eq!(orchestra_get(2), 1.);
    }
    orchestra_restore(3, 0.43, -0.85, 0.97);
    let old = orchestra_get(5);
    turn(0.25, -1., 0);
    assert!(orchestra_get(5) > old);
    assert!(orchestra_get(3) > 0.96);
    orchestra_restore(4, 0.45, 0.7, 0.);
    assert_eq!(orchestra_get(6), 1.);
    assert_eq!(orchestra_get(3), 1.);
}

#[test]
fn one_touched_player_has_a_delayed_neighbour_on_its_own_tape() {
    use ninth_bell::circles::limbo::side::orchestra::orchestra_touch;
    orchestra_restore(0, -1., 0., 0.);
    orchestra_touch(7, 1.);
    turn(0.16, -1., 0);
    assert_eq!(orchestra_get(32), 0.);
    orchestra_restore(1, -1., 0., 0.);
    orchestra_touch(7, 1.);
    turn(0.13, -1., 0);
    assert!(orchestra_get(32) > 0.12);
    assert!(orchestra_get(33) > 0. && orchestra_get(33) < orchestra_get(32));
    assert_eq!(orchestra_get(34), 0.);
    turn(3.5, -1., 0);
    assert!(orchestra_get(32).abs() < 0.002);
}
