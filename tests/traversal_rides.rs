use ninth_bell::physics::traverse::{
    actor_board, actor_get, actor_go, actor_reset, actor_restore, actor_tick, guide_get,
    guide_reset, guide_restore, guide_step, ride,
};
use ninth_bell::{
    drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release, reset, save,
    save_len, step, visit,
};
const FERRY: u32 = 28;
const DT: f32 = 1. / 60.;
fn x(scene: u32, local: f32) -> f32 {
    scene as f32 * 960. + local
}
fn move_to(id: u32, x: f32, y: f32) {
    grab(id as i32);
    assert_eq!(prop(id, 4), 1.);
    drag_to(x, y);
    release();
}
fn dock(p: u32, t: u32) {
    move_to(p, prop(t, 1), prop(t, 2));
}
fn settings(scene: u32, v: &[f32]) {
    assert_eq!(load_begin(scene), 1);
    for (i, f) in v.iter().enumerate() {
        assert_eq!(load_value(i as u32, *f), 1);
    }
    assert_eq!(load_commit(), 1);
}
fn deck_y(scene: u32, wx: f32) -> f32 {
    let a = ride(scene, 1);
    ride(scene, 3) + (wx - a) / (ride(scene, 2) - a) * (ride(scene, 4) - ride(scene, 3))
}
fn walk(dest: f32, y: f32, frames: usize) {
    actor_go(dest, y, 0);
    for _ in 0..frames {
        actor_tick(DT);
    }
}
fn cross(frames: usize, dx: f32) {
    for _ in 0..frames {
        step(DT);
        actor_tick(DT);
        let place = x(FERRY, prop(3, 1)) + dx;
        guide_step(DT, place, deck_y(FERRY, place), x(FERRY, 870.));
    }
}

fn assert_midstream_resume(limit: f32) {
    let facts: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    let feet = [actor_get(0), actor_get(1), guide_get(0), guide_get(1)];
    reset(FERRY);
    settings(FERRY, &facts);
    actor_restore(feet[0], feet[1], limit);
    guide_restore(feet[2], feet[3], limit);
    assert_eq!(actor_get(11), 29.);
    assert_eq!(guide_get(11), 29.);
}

fn assert_return_trip() {
    walk(x(FERRY, 703.), 377., 140);
    assert_eq!(actor_get(11), 0.);
    assert_eq!(actor_get(1), 377.);
    assert_eq!(actor_board(FERRY, x(FERRY, 641.)), 1);
    cross(100, -10.);
    inspect(7);
    cross(470, -10.);
    assert!(prop(3, 1) < 353. && actor_get(11) == 29.);
    walk(x(FERRY, 281.), 377., 110);
    assert!((actor_get(0) - x(FERRY, 281.)).abs() < 0.1);
    assert_eq!(meter(3), 1.);
}

#[test]
fn both_passengers_stand_on_the_moving_gunwale_reload_midstream_and_return_on_the_same_hull() {
    reset(FERRY);
    let limit = x(FERRY, 870.);
    actor_reset(x(FERRY, 297.), limit);
    guide_reset(x(FERRY, 301.), limit);
    assert_eq!(actor_board(FERRY, x(FERRY, 342.)), 1);
    cross(100, -10.);
    assert_eq!(actor_get(11), 29.);
    assert_eq!(guide_get(11), 29.);
    let offset = actor_get(0) - x(FERRY, prop(3, 1));
    dock(0, 5);
    move_to(1, prop(1, 1), prop(3, 2) - 5.);
    inspect(2);
    cross(68, -10.);
    assert!(prop(3, 1) > 375. && prop(3, 1) < 580.);
    assert!((actor_get(0) - x(FERRY, prop(3, 1)) - offset).abs() < 2.);
    assert!((actor_get(1) - deck_y(FERRY, actor_get(0))).abs() < 0.2);
    assert_midstream_resume(limit);
    cross(410, -10.);
    inspect(6);
    assert_eq!(meter(3), 1.);
    assert_return_trip();
}

#[test]
fn diving_from_the_ferry_reaches_real_water_and_a_low_bank_allows_another_boarding() {
    reset(FERRY);
    let place = x(FERRY, 341.);
    actor_restore(place, deck_y(FERRY, place), x(FERRY, 819.));
    walk(x(FERRY, 354.), 480., 200);
    walk(x(FERRY, 359.), 480., 40);
    actor_go(x(FERRY, 445.), 481., 0);
    let mut swam = false;
    for _ in 0..180 {
        actor_tick(DT);
        swam |= actor_get(4) == 7.;
    }
    assert!(swam);
    assert_eq!(actor_get(11), 0.);
    assert_eq!(actor_board(FERRY, place), 1);
    for _ in 0..450 {
        actor_tick(DT);
    }
    assert_eq!(actor_get(11), 29.);
    assert!((actor_get(1) - deck_y(FERRY, actor_get(0))).abs() < 0.1);
    assert_eq!(visit(27), 1);
    assert!(ride(FERRY, 2) > place);
}

#[test]
fn two_people_weigh_the_hull_down_and_crossing_the_centerline_reverses_its_trim() {
    reset(FERRY);
    let limit = x(FERRY, 870.);
    actor_reset(x(FERRY, 282.), limit);
    guide_reset(x(FERRY, 278.), limit);
    let empty = prop(3, 2);
    let left = x(FERRY, 318.);
    actor_restore(left, deck_y(FERRY, left), limit);
    let single = prop(3, 2);
    assert!(single > empty + 1. && prop(3, 3) < 0.);
    guide_restore(left + 5., deck_y(FERRY, left + 5.), limit);
    assert!(prop(3, 2) > single + 1. && ride(FERRY, 3) > ride(FERRY, 4));
    let right = x(FERRY, 362.);
    actor_board(FERRY, right);
    cross(160, 17.);
    assert!(ride(FERRY, 3) < ride(FERRY, 4) && prop(3, 3) > 0.);
    actor_reset(x(FERRY, 281.), limit);
    guide_reset(x(FERRY, 279.), limit);
    assert_eq!(prop(3, 2), empty);
}
