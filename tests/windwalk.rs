use ninth_bell::circles::lust::side::windwalk::{
    windwalk_exposed, windwalk_get as rig, windwalk_reset, windwalk_restore, windwalk_step,
};
use ninth_bell::physics::traverse::windfolk::{windfolk_get, windfolk_reset, windfolk_step};
use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_restore, actor_tick, guide_get, guide_reset, guide_step,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, visit};

const DT: f32 = 1. / 60.;
const HINGE: f32 = 10. * 960. + 870.;
const LIMIT: f32 = 12. * 960.;
fn item(kind: u16) -> i32 {
    let Some(id) = (0..count()).find(|i| prop(*i, 0) == f32::from(kind)) else {
        panic!("The stage is missing fitting {kind}")
    };
    id as i32
}
fn pull(kind: u16, x: f32, y: f32) {
    grab(item(kind));
    drag_to(x, y);
    release();
}
fn indicate() {
    pull(1601, 282., 385.);
    inspect(item(1602));
}
fn step_both(to: f32, height: f32) {
    actor_tick(DT);
    guide_step(DT, to, height, LIMIT);
    windwalk_step(DT);
}

#[test]
fn the_singers_leave_their_actual_horns_and_take_opposite_balconies_then_walk_back_to_work() {
    let home = 10. * 960.;
    windwalk_reset(11);
    windfolk_reset(home + 75., 11);
    visit(10);
    pull(1600, 826., 349.);
    let beginnings = [windfolk_get(0, 0), windfolk_get(1, 0)];
    let end = 11. * 960. + 176.;
    windfolk_step(DT, end, 10);
    assert_eq!(beginnings, [windfolk_get(0, 0), windfolk_get(1, 0)]);
    windfolk_step(DT, end, 11);
    assert!(
        (windfolk_get(0, 0) - beginnings[0]).abs() < 1.,
        "a new address cannot teleport the singer"
    );
    let mut hung = false;
    for _ in 0..1300 {
        windfolk_step(DT, end, 11);
        windwalk_step(DT);
        hung |= windfolk_get(1, 4) == 5.;
    }
    assert!(hung, "Rosina must use her hands to cross the raised lip");
    assert!((windfolk_get(0, 0) - home - 841.).abs() < 2.);
    assert!((windfolk_get(1, 0) - end + 3.).abs() < 2.);
    for _ in 0..1300 {
        windfolk_step(DT, home + 140., 11);
        windwalk_step(DT);
    }
    assert!(
        (windfolk_get(0, 0) - beginnings[0]).abs() < 2.
            && (windfolk_get(1, 0) - beginnings[1]).abs() < 2.
    );
}
#[test]
fn both_travellers_can_walk_the_loaded_slats_and_climb_either_bank_from_the_catch_net() {
    windwalk_reset(11);
    visit(10);
    pull(1600, 826., 349.);
    for _ in 0..360 {
        windwalk_step(DT);
    }
    assert!(
        rig(8) > 358.,
        "reefed leaf must physically reach the facing sill"
    );
    for (start, finish) in [(HINGE - 73., HINGE + 223.), (HINGE + 223., HINGE - 73.)] {
        actor_reset(start, LIMIT);
        guide_reset(start, LIMIT);
        actor_go(finish, 359., 0);
        let mut ridden = [false; 2];
        for _ in 0..580 {
            step_both(finish, 359.);
            ridden[0] |= actor_get(11) == 11.;
            ridden[1] |= guide_get(11) == 11.;
        }
        assert_eq!(ridden, [true; 2]);
        assert!((actor_get(0) - finish).abs() < 1. && (guide_get(0) - finish).abs() < 1.);
    }
    for (start, finish) in [(HINGE + 16., HINGE - 18.), (HINGE + 167., HINGE + 209.)] {
        actor_reset(start, LIMIT);
        guide_reset(start, LIMIT);
        actor_go(finish, 359., 0);
        let mut climb = [false; 2];
        for _ in 0..420 {
            step_both(finish, 359.);
            climb[0] |= actor_get(4) == 6.;
            climb[1] |= guide_get(4) == 6.;
        }
        assert_eq!(climb, [true; 2]);
        assert!((actor_get(0) - finish).abs() < 1. && (guide_get(0) - finish).abs() < 1.);
    }
}
#[test]
fn exposed_wind_raises_the_leaf_and_opposes_the_body_above_the_sheltered_catch_net() {
    windwalk_reset(11);
    for _ in 0..300 {
        windwalk_step(DT);
    }
    let open = rig(8);
    assert!(
        open < 245.,
        "the loose leaf must stand well clear of the second sill"
    );
    let x = HINGE + 18.;
    let slope = (rig(8) - 359.) / (rig(7) - HINGE);
    actor_restore(x, 359. + 18. * slope, LIMIT);
    assert!(actor_get(14) > 0.8 && actor_get(11) == 11.);
    for _ in 0..180 {
        actor_tick(DT);
        windwalk_step(DT);
    }
    assert!(rig(8) > open + 0.25, "boot moment must lower the upper end");
    actor_reset(HINGE + 125., LIMIT);
    assert_eq!(actor_get(14), 0., "a worker in the net is sheltered");
}

#[test]
fn open_sail_sends_a_walker_onto_the_net_instead_of_supplanting_the_lower_return_route() {
    windwalk_reset(11);
    let finish = HINGE + LENGTH_TO_BANK;
    actor_reset(HINGE - 17., LIMIT);
    actor_go(finish, 359., 0);
    let mut fell = false;
    let mut net = false;
    let mut climbed = false;
    for _ in 0..840 {
        actor_tick(DT);
        windwalk_step(DT);
        fell |= actor_get(4) == 4.;
        net |= actor_get(1) > 432.;
        climbed |= net && actor_get(4) == 6.;
    }
    assert!(
        fell && net && climbed,
        "Mara must land under the open leaf and use the ladder, x={} y={}",
        actor_get(0) - HINGE,
        actor_get(1)
    );
    assert!((actor_get(0) - finish).abs() < 1.);
}

const LENGTH_TO_BANK: f32 = 226.;
#[test]
fn a_wrong_or_strained_splice_remains_free_and_bice_can_demonstrate_before_either_assignment() {
    windwalk_reset(10);
    visit(11);
    inspect(item(1602));
    pull(1601, 282., 385.);
    assert_eq!(rig(1), 0.);
    windwalk_exposed(1);
    inspect(item(1602));
    assert_eq!(prop(item(1603) as u32, 6), 0.);
    grab(item(1601));
    drag_to(282., 385.);
    assert!(rig(10) > 0.99);
    cancel();
    assert_eq!(rig(1), 2.);
    indicate();
    pull(1603, 253., 355.);
    assert_eq!(rig(2), 0.);
    pull(1600, 112., 344.);
    pull(1603, 204., 398.);
    assert_eq!(rig(2), 0.);
}
#[test]
fn each_running_splice_remembers_its_half_return_and_rejects_missing_demonstrations() {
    for (branch, x, y) in [(1, 151., 314.), (2, 253., 355.)] {
        windwalk_reset(11);
        visit(11);
        indicate();
        pull(1600, 112., 344.);
        pull(1603, x, y);
        assert_eq!(rig(2), branch as f32);
        visit(13);
        pull(1605, 210., 364.);
        let at = rig(3);
        assert!((0.45..0.6).contains(&at));
        let record = std::array::from_fn::<_, 6, _>(|i| rig(i as u32));
        windwalk_reset(14);
        assert_eq!(
            windwalk_restore(record[0], 3 + 4 * branch, at, record[4], record[5], 14),
            1
        );
        assert_eq!(rig(3), at);
        assert_eq!(windwalk_restore(0., 4 * branch, at, 0., 0., 14), 0);
        assert_eq!(rig(2), branch as f32);
        pull(1605, 247., 364.);
        assert_eq!(rig(3), 1.);
    }
}
