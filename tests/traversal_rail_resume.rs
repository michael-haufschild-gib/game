use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_tick, body_restore_on, body_resume_pose, guide_get,
    guide_reset, guide_step, ride,
};
use ninth_bell::{drag_to, grab, load_begin, load_commit, load_value, release};

const SCENE: u32 = 24;
const LIMIT: f32 = 24. * 960. + 900.;
const FRAME: f32 = 1. / 60.;
const UNKNOWN: u32 = u32::MAX;

fn haul(y: f32) {
    grab(6);
    drag_to(703., y);
    release();
}
fn raised_cage() -> (f32, f32) {
    load_begin(SCENE);
    for (i, v) in [1., 1., 1., 0., 1.].into_iter().enumerate() {
        load_value(i as u32, v);
    }
    assert_eq!(load_commit(), 1);
    haul(340.);
    let edge = ride(SCENE, 1);
    let dest = edge + 16.;
    actor_reset(edge - 14., LIMIT);
    guide_reset(edge - 14., LIMIT);
    actor_go(dest, 363., 0);
    for _ in 0..160 {
        actor_tick(FRAME);
        guide_step(FRAME, dest, 363., LIMIT);
        if actor_get(4) == 6. && guide_get(4) == 6. && actor_get(1) < 405. {
            return (edge, dest);
        }
    }
    panic!("both walkers must actually be climbing the raised cage rail");
}

#[test]
fn the_saved_mid_climb_hands_stay_on_the_rail_when_the_cage_moves_then_both_can_mantle_it() {
    let (edge, dest) = raised_cage();
    let people = [
        (actor_get(12), actor_get(13)),
        (guide_get(12), guide_get(13)),
    ];
    for (id, (x, y)) in people.into_iter().enumerate() {
        body_restore_on(id as u32, x, y, LIMIT, 25);
        assert_eq!(body_resume_pose(id as u32, 1, 1., y, 25), 1);
    }
    assert_eq!((actor_get(4), guide_get(4)), (5., 5.));
    assert_eq!((actor_get(7), guide_get(7)), (edge, edge));
    let old = ride(SCENE, 3);
    haul(346.);
    actor_tick(FRAME);
    guide_step(FRAME, guide_get(0), guide_get(1), LIMIT);
    let rise = ride(SCENE, 3) - old;
    assert!(rise > 4.);
    assert!((actor_get(1) - people[0].1 - rise).abs() < 0.15);
    assert!((guide_get(1) - people[1].1 - rise).abs() < 0.15);
    actor_go(dest, ride(SCENE, 3), 0);
    for _ in 0..180 {
        actor_tick(FRAME);
        guide_step(FRAME, dest, ride(SCENE, 3), LIMIT);
    }
    assert_eq!((actor_get(11), guide_get(11)), (25., 25.));
    assert!(
        (actor_get(1) - ride(SCENE, 3)).abs() < 0.1 && (guide_get(1) - ride(SCENE, 3)).abs() < 0.1
    );
}

#[test]
fn historical_grips_require_a_unique_reachable_rail_and_cannot_turn_a_pedestrian_into_a_hanging_passenger()
 {
    let _ = raised_cage();
    let x = actor_get(12);
    let y = actor_get(13);
    body_restore_on(0, x, y, LIMIT, 0);
    assert_eq!(body_resume_pose(0, 1, -1., y, 25), 0);
    assert_eq!(body_resume_pose(0, 1, 1., y, 29), 0);
    assert_eq!(body_resume_pose(0, 2, 1., y, UNKNOWN), 1);
    assert_eq!((actor_get(4), actor_get(11)), (5., 25.));
    body_restore_on(1, x, 423., LIMIT, 0);
    assert_eq!(body_resume_pose(1, 2, 1., 423., UNKNOWN), 0);
    assert_eq!((guide_get(1), guide_get(11)), (423., 0.));
    haul(398.);
    body_restore_on(0, x, y, LIMIT, 25);
    assert_eq!(body_resume_pose(0, 1, 1., y, 25), 0);
    assert_ne!(actor_get(4), 5.);
}
