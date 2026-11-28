use ninth_bell::circles::wrath::side::hearing::{
    hearing_load_begin, hearing_load_end, hearing_load_value, hearing_person as feet,
    hearing_read as read, hearing_reset, hearing_saved, hearing_start, hearing_step as step,
    hearing_wake, hearing_water,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, visit};
const BASE: f32 = 30. * 960.;
const FIELDS: usize = 37;
fn part(kind: u16) -> i32 {
    let Some(id) = (0..count()).find(|&i| prop(i, 0) == f32::from(kind)) else {
        panic!("missing petition fitting {kind}");
    };
    id as i32
}
fn pull(k: u16, x: f32, y: f32) {
    grab(part(k));
    drag_to(x, y);
    release();
}
fn look(k: u16) {
    inspect(part(k));
}
fn run(seconds: u16) {
    for _ in 0..seconds * 60 {
        step(1. / 60., 743.);
    }
}
fn wait(field: u32, value: f32) {
    for _ in 0..2100 {
        if read(field) == value {
            return;
        }
        step(1. / 60., 743.);
    }
    let group = std::array::from_fn::<_, 3, _>(|i| (feet(i, 0) - BASE, feet(i, 1), feet(i, 11)));
    panic!(
        "No value {value} on {field}. Phase {}, keel {}, along {}, people {group:?}",
        read(0),
        read(7),
        read(16)
    );
}
fn start() {
    hearing_reset();
    visit(30);
    assert_eq!(hearing_start(222., 423., 0.7), 1);
}
fn archive() -> [f32; FIELDS] {
    std::array::from_fn(|i| hearing_saved(i))
}
fn load(row: [f32; FIELDS], front: u32) -> u32 {
    hearing_load_begin();
    for (i, v) in row.into_iter().enumerate() {
        assert_eq!(hearing_load_value(i, v), 1);
    }
    hearing_load_end(front)
}
fn berth(side: u8) {
    visit(30);
    if side == 2 {
        pull(2200, 709.4, 378.);
        wait(22, 1.);
    }
    pull(2202, if side == 1 { 750. } else { 810. }, 349.);
    pull(2203, if side == 1 { 830. } else { 869. }, 320.);
    pull(2200, 737., 378.);
    visit(31);
    pull(2204, 43., 433.);
    wait(0, 4.);
}
fn pull_off(side: u8) {
    pull(2204, 43., 381.);
    pull(2201, if side == 1 { 51.8 } else { 52.7 }, 404.);
    wait(21, 1.);
}
#[test]
fn a_misplaced_chest_is_caught_and_letting_go_of_a_loaded_warp_pulls_the_boat_back() {
    start();
    look(2206);
    assert_eq!(read(18), 16.);
    look(2205);
    assert_eq!(read(18), 17.);
    pull(2202, 810., 349.);
    assert_eq!(read(17), 1.);
    assert_eq!(read(4), 0.);
    grab(part(2200));
    drag_to(737., 378.);
    run(1);
    let made = read(7);
    assert!(made > 550. && made < 720.);
    cancel();
    assert_eq!(read(2), 0.);
    run(6);
    assert!(read(7) < made - 15.);
}
#[test]
fn a_single_warp_moves_the_same_hood_past_each_witness_in_turn() {
    start();
    look(2206);
    look(2205);
    pull(2200, 707., 378.);
    run(5);
    assert!(read(12) > 0.65 && read(13) < 0.03);
    look(2205);
    assert_eq!(read(18), 19.);
    visit(31);
    look(2205);
    assert_eq!(read(18), 23.);
    pull(2201, 55.6, 404.);
    run(5);
    assert!(read(13) > 0.65 && read(12) < 0.03);
    look(2205);
    assert_eq!(read(18), 31.);
    assert!(feet(0, 0) > BASE + 1020.);
    assert_eq!(read(0), 1.);
}
#[test]
fn a_wave_under_the_bow_changes_the_draught_and_trim_of_the_idle_hull() {
    start();
    run(3);
    let upright = read(9);
    hearing_wake(BASE + 550., 28.);
    for _ in 0..15 {
        step(1. / 60., 743.);
    }
    assert!(hearing_water(8).abs() > 0.4);
    assert!((read(9) - upright).abs() > 0.0002);
}
fn follow_ada(until: impl Fn() -> bool) {
    for _ in 0..720 {
        step(1. / 60., 743.);
        if until() {
            return;
        }
    }
    panic!("Ada did not reach the expected part of the gunwale");
}
#[test]
fn a_petitioner_can_reopen_the_hearing_mid_grip_and_climb_onto_the_same_skiff() {
    start();
    follow_ada(|| feet(0, 4) == 5. && feet(0, 11) == 31.);
    let hanging = archive();
    assert_eq!(hanging[24], -31.);
    let y = hanging[20];
    for tag in [-31., 31.] {
        let mut original = hanging;
        original[24] = tag;
        assert_eq!(load(original, 31), 1);
        assert_eq!(feet(0, 4), 5.);
        assert!((feet(0, 1) - y).abs() < 0.01);
        follow_ada(|| feet(0, 0) > BASE + read(7) && feet(0, 11) == 31.);
        assert!(feet(0, 1) < y - 29.);
    }
    let mut forged = hanging;
    forged[19] += 20.;
    assert_eq!(load(forged, 31), 0);
}
#[test]
fn the_two_seatings_load_different_people_and_keep_the_changed_pen() {
    for side in [1, 2] {
        start();
        berth(side);
        assert_eq!(read(1), f32::from(side));
        assert_eq!(
            (0..3).map(|i| feet(i, 11)).collect::<Vec<_>>(),
            if side == 1 {
                vec![31., 0., 0.]
            } else {
                vec![0., 31., 31.]
            }
        );
        look(2206);
        assert_eq!(read(0), 4.);
        pull_off(side);
        assert!(read(14) > 0.49 && read(15) > 0.49);
        attest_and_reload();
    }
}
fn attest_and_reload() {
    let waiting = archive();
    assert_eq!(load(waiting, 31), 1);
    assert_eq!(archive(), waiting);
    look(2206);
    assert_eq!(read(0), 5.);
    let attested = archive();
    assert!(attested[17] > 0.49 && attested[18] > 0.49);
    run(6);
    assert!(feet(0, 0) > BASE + 1065.);
    wait(19, 1.);
    assert!((feet(0, 0) - (32. * 960. + 743.)).abs() < 4.);
    assert_eq!(load(attested, 31), 1);
    let mut forged = attested;
    forged[18] = 0.;
    assert_eq!(load(forged, 62), 0);
    assert_eq!(archive(), attested);
}
#[test]
fn the_board_only_accepts_adults_at_a_real_berth_and_they_can_give_up_their_first_seats() {
    start();
    pull(2202, 750., 349.);
    pull(2203, 830., 320.);
    visit(31);
    pull(2204, 43., 433.);
    run(10);
    assert_eq!(read(16), 0.);
    assert_eq!(read(0), 1.);
    let missing = archive();
    assert_eq!(load(missing, 30), 0);
    assert_eq!(archive(), missing);
    visit(30);
    pull(2200, 737., 378.);
    wait(0, 4.);
    pull(2203, 869., 320.);
    wait(0, 6.);
    let returning = archive();
    assert_eq!(load(returning, 31), 1);
    wait(0, 1.);
    assert_eq!(feet(0, 11), 0.);
    assert_eq!(read(1), 0.);
    visit(31);
    pull(2204, 43., 381.);
    berth(2);
    pull_off(2);
    look(2206);
    assert_eq!(read(0), 5.);
    assert_eq!(read(1), 2.);
}
