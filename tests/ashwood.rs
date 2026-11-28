use ninth_bell::circles::violence::side::ashwood::{
    ashwood_load_begin, ashwood_load_end, ashwood_load_value, ashwood_read, ashwood_reset,
    ashwood_step,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, visit};

fn fitting(scene: u32, kind: u16) -> u32 {
    assert_eq!(visit(scene), 1);
    (0..count())
        .find(|id| prop(*id, 0) == f32::from(kind))
        .unwrap_or_else(|| panic!("missing fitting {kind} in room {scene}"))
}
fn shift(scene: u32, kind: u16, x: f32, y: f32) {
    let id = fitting(scene, kind);
    grab(id as i32);
    assert_eq!(prop(id, 4), 1.0);
    drag_to(x, y);
    release();
}
fn take(scene: u32, kind: u16) {
    let id = fitting(scene, kind);
    inspect(id as i32);
}
fn turns(seconds: u32) {
    for _ in 0..seconds * 60 {
        ashwood_step(1.0 / 60.0);
    }
}
fn remember() -> [f64; 11] {
    std::array::from_fn(|i| ashwood_read(i as u32))
}
fn restore(data: [f64; 11], frontier: u32) -> u32 {
    ashwood_load_begin();
    for (i, x) in data.into_iter().enumerate() {
        assert_eq!(ashwood_load_value(i, x), 1);
    }
    ashwood_load_end(frontier)
}
fn supply() {
    shift(42, 1100, 93., 349.);
    turns(12);
}
fn tongue(split: f32) {
    shift(43, 1101, 665. + 82. * split, 376.);
    turns(12);
}
fn slip() {
    shift(46, 1104, 258., 344.);
}

#[test]
fn one_volume_crosses_two_races_before_the_forebays_respond() {
    ashwood_reset();
    let gate = fitting(42, 1100);
    grab(gate as i32);
    drag_to(93., 346.);
    ashwood_step(1. / 120.);
    assert!(ashwood_read(3) > 0.01);
    assert_eq!(ashwood_read(4), 0.);
    assert!(ashwood_read(5) < 0.21);
    ashwood_step(1. / 120.);
    assert!(ashwood_read(4) > 0.0);
    assert_eq!(
        ashwood_read(0),
        0.0,
        "the checkpoint cannot save a lifted unplaced gate"
    );
    cancel();
    assert_eq!(ashwood_read(20), 0.0);
    assert!(
        ashwood_read(3) > 0.0,
        "cancelling the stroke cannot remove admitted water"
    );
    for divider in [0., 1., 0.24, 0.76] {
        supply();
        tongue(divider);
        let total = (2..8).fold(0., |sum, field| sum + ashwood_read(field));
        assert!((total - 6.).abs() < 1e-9);
        assert!((ashwood_read(15) + ashwood_read(16) - 1.45 * ashwood_read(4)).abs() < 1e-9);
    }
}

#[test]
fn dry_roots_and_equal_floats_hold_the_fork_and_each_livelihood_can_depart() {
    for (split, who) in [(0.24, 1.), (0.76, 2.)] {
        ashwood_reset();
        take(44, 1102);
        assert_eq!(ashwood_read(8), 0.);
        supply();
        take(45, 1103);
        take(44, 1102);
        assert_eq!(ashwood_read(8), 3.);
        slip();
        assert_eq!(ashwood_read(9), 0., "two equal working heads foul the fork");
        tongue(1.);
        slip();
        assert_eq!(ashwood_read(9), 0., "a dry nursery drops the idler");
        tongue(split);
        assert_eq!(ashwood_read(11), who);
        shift(46, 1104, 227., 358.);
        assert_eq!(
            ashwood_read(9),
            0.,
            "dropping on the closed hitch does not launch"
        );
        slip();
        let bank = ashwood_read(12);
        assert_eq!(ashwood_read(9), who);
        turns(3);
        assert!(ashwood_read(12) > bank + 300.);
        let other = fitting(43, 1101);
        assert_eq!(prop(other, 6), 0.);
    }
}

#[test]
fn a_partial_flow_restores_atomically_and_the_passenger_keeps_their_place() {
    ashwood_reset();
    supply();
    take(44, 1102);
    let waiting = remember();
    take(45, 1103);
    assert_eq!(restore(waiting, 44), 1);
    assert_eq!(ashwood_read(8), 1.);
    assert_eq!(restore(waiting, 43), 0);
    assert_eq!(remember(), waiting);
    let mut leaked = waiting;
    leaked[4] += 0.3;
    assert_eq!(restore(leaked, 46), 0);
    take(45, 1103);
    tongue(0.76);
    slip();
    turns(1);
    let en_route = remember();
    assert_eq!(restore(en_route, 45), 0);
    ashwood_reset();
    assert_eq!(restore(en_route, 46), 1);
    assert_eq!(remember(), en_route);
    turns(40);
    assert_eq!(ashwood_read(12), 49. * 960. + 195.);
    assert_eq!(ashwood_read(9), 2.);
}

#[test]
fn an_almost_empty_open_cistern_cannot_draw_water_from_an_empty_race() {
    ashwood_reset();
    let mut dry = remember();
    dry[0] = 1.0;
    dry[2..8].copy_from_slice(&[0.000_000_000_001, 0., 0., 5.999_999_999_999, 0., 0.]);
    assert_eq!(restore(dry, 41), 0);
    assert_eq!(restore(dry, 46), 1);
    ashwood_step(1.0 / 120.0);
    assert!((0.0..1e-12).contains(&ashwood_read(2)));
    turns(3);
    let stored = remember();
    assert!(stored[2..8].iter().all(|v| *v >= 0.0));
    assert!((stored[2..8].iter().sum::<f64>() - 6.0).abs() < 1e-9);
}
