use ninth_bell::circles::wrath::side::hearing::{
    hearing_read, hearing_reset, hearing_start, hearing_step,
};
use ninth_bell::physics::traverse::{
    actor_get, actor_restore, actor_tick, body_restore_on, guide_get, guide_restore, guide_step,
    ride, sole_height,
};
use ninth_bell::{count, drag_to, grab, prop, release, visit};

const BASE: f32 = 30. * 960.;
const END: f32 = 32. * 960.;

fn bring_boat_under_quay() -> (f32, f32) {
    hearing_reset();
    visit(30);
    hearing_start(222., 423., 0.7);
    let Some(warp) = (0..count()).find(|&i| prop(i, 0) == 2200.) else {
        panic!("missing upper warp");
    };
    grab(warp as i32);
    drag_to(709.4, 378.);
    release();
    for _ in 0..750 {
        hearing_step(1. / 60., 743.);
    }
    let x = BASE + hearing_read(7);
    let deck = (ride(30, 3) + ride(30, 4)) * 0.5;
    assert!((BASE + 750. ..BASE + 835.).contains(&x) && deck > 408.);
    (x, deck)
}

#[test]
fn either_person_can_resume_on_a_boat_beneath_the_public_quay() {
    let (x, deck) = bring_boat_under_quay();
    for legacy in [false, true] {
        if legacy {
            actor_restore(x, deck, END);
            guide_restore(x, 377., END);
        } else {
            body_restore_on(0, x, deck, END, 31);
            body_restore_on(1, x, 377., END, 0);
        }
        assert_eq!((actor_get(11), guide_get(11)), (31., 0.));
        assert!((sole_height(0, x + 8.) - deck).abs() < 3.);
        assert_eq!(sole_height(1, x + 8.), 377.);
        actor_tick(1. / 60.);
        guide_step(1. / 60., x, 377., END);
        assert!(actor_get(1) - guide_get(1) > 30.);
        if legacy {
            guide_restore(x, deck, END);
            actor_restore(x, 377., END);
        } else {
            body_restore_on(1, x, deck, END, 31);
            body_restore_on(0, x, 377., END, 0);
        }
        assert_eq!((actor_get(11), guide_get(11)), (0., 31.));
        assert!((guide_get(1) - deck).abs() < 0.05);
    }
}

#[test]
fn an_unmatched_deck_hint_cannot_pull_a_pedestrian_through_the_quay() {
    let (x, deck) = bring_boat_under_quay();
    body_restore_on(0, x, 377., END, 31);
    body_restore_on(1, BASE + 730., deck, END, 31);
    assert_eq!((actor_get(1), actor_get(11)), (377., 0.));
    assert_eq!(guide_get(11), 0.);
    let sloping_street = 423. - (730. - 698.) * 46. / 52.;
    assert!((guide_get(1) - sloping_street).abs() < 0.1);
}

#[test]
fn standing_passengers_move_with_the_hull_without_walking_down_a_floorboard() {
    let (x, deck) = bring_boat_under_quay();
    body_restore_on(0, x, deck, END, 31);
    body_restore_on(1, x, deck, END, 31);
    let Some(warp) = (0..count()).find(|&i| prop(i, 0) == 2200.) else {
        panic!("missing upper warp");
    };
    grab(warp as i32);
    drag_to(737., 378.);
    release();
    for _ in 0..170 {
        hearing_step(1. / 60., 743.);
        actor_tick(1. / 60.);
        let mid = (ride(30, 1) + ride(30, 2)) * 0.5;
        guide_step(1. / 60., mid, (ride(30, 3) + ride(30, 4)) * 0.5, END);
    }
    assert!(actor_get(0) - x > 75. && guide_get(0) - x > 75.);
    assert!(actor_get(15).abs() < 1. && guide_get(15).abs() < 2.);
    assert_eq!((actor_get(11), guide_get(11)), (31., 31.));
}
