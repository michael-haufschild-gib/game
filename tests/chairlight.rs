use ninth_bell::circles::heresy::side::chairlight::{chair_load, chair_read as read, chair_reset, chair_save, chair_step};
use ninth_bell::physics::traverse::{
    actor_get, actor_go, actor_reset, actor_restore, actor_tick, guide_get, guide_reset, guide_step,
};
use ninth_bell::{cancel, count, drag_to, grab, inspect, meter, prop, release, reset};
const ROOM: f32 = 38. * 960.;
fn id(k: u32) -> i32 {
    let Some(id)=(0..count()).find(|&i|prop(i,0)==k as f32) else{
        panic!("the chair is missing fitting {k}");
    };
    id as i32
}
fn slide(i: i32, x: f32, y: f32) {
    grab(i);
    drag_to(x, y);
    release();
}
fn frames(n: u32, sworn: bool) {
    for _ in 0..n {
        let leaving = read(0) >= 2. && read(4) <= 0.04;
        let guide = if leaving { 451. } else { 531. };
        actor_tick(1. / 60.);
        guide_step(1. / 60., ROOM + guide, 423., ROOM + 940.);
        chair_step(1. / 60., 38, sworn.into());
    }
}
fn open() {
    chair_reset();
    reset(38);
    actor_reset(ROOM + 480., ROOM + 940.);
    guide_reset(ROOM + 308., ROOM + 940.);
    frames(20, false);
    assert_eq!(read(0), 0.);
    slide(1, 503., 365.);
    slide(0, 339., 365.);
    slide(2, 531., 395.);
    inspect(3);
    assert_eq!(meter(3), 1.);
    frames(260, false);
    assert!(read(4) > 0.99 && read(3) > 5.38);
    assert_eq!(guide_get(1), 423.);
}
fn walk(x: f32) {
    actor_go(ROOM + x, 423., 0);
    frames(410, false);
    assert!(
        (actor_get(0) - ROOM - x).abs() < 1.,
        "body stopped at {}",
        actor_get(0) - ROOM
    );
}
fn examine(k: u32) {
    let p = id(k);
    walk(prop(p as u32, 1));
    inspect(p);
}
fn upper() {
    examine(3002);
    assert_eq!(read(1), 1.);
    assert_eq!([read(11), read(12), read(18)], [1., 0., 0.]);
}
fn lower(door: u32) {
    examine(door);
    walk(540.);
    assert_eq!([actor_get(1), guide_get(1)], [486., 423.]);
    let lower = id(3003);
    inspect(lower);
    assert_eq!([read(11), read(12), read(18)], [1., 1., 0.]);
}
fn signed() {
    open();
    upper();
    lower(3000);
    examine(3001);
    examine(3004);
    assert_eq!(read(0), 2.);
    let mut clear_view = false;
    for _ in 0..335 {
        frames(1, false);
        if (guide_get(0) - ROOM - 531.).abs() < 23. {
            assert_eq!(read(5), 698.);
        }
        clear_view |= read(3) < 0.4 && read(18) == 1. && read(5) > 555.;
    }
    assert!(
        clear_view,
        "the empty oak never cleared between the two seated witnesses"
    );
    assert_eq!(read(0), 3.);
    assert!(read(3) > 6.85);
}
#[test]
fn one_unmoved_lamp_lights_the_hand_while_the_official_seat_blinds_and_the_lower_walk_sees() {
    open();
    upper();
    let wick = prop(0, 1);
    inspect(id(3003));
    assert_eq!(read(1), 1.);
    lower(3000);
    assert_eq!(read(1), 3.);
    examine(3001);
    assert_eq!([actor_get(1), read(2), prop(0, 1)], [423., 0., wick]);
    lower(3001);
    examine(3000);
    assert_eq!(actor_get(1), 423.);
    assert_eq!(prop(0, 1), wick);
}
#[test]
fn the_second_body_cannot_take_the_seat_before_the_first_has_left_and_the_keeper_needs_a_real_unloading()
 {
    signed();
    assert_eq!(read(7), 0.);
    let rail = id(3005);
    grab(rail);
    assert_ne!(prop(rail as u32, 4), 1.);
    walk(485.);
    frames(15, true);
    slide(rail, 681., 403.);
    assert_eq!(read(0), 3.);
    assert_eq!(read(18), 0.);
    walk(649.);
    assert!(read(3) < 2.);
    grab(rail);
    drag_to(680., 403.);
    cancel();
    assert_eq!(read(6), 0.);
    slide(rail, 680., 403.);
    walk(483.);
    frames(120, true);
    assert_eq!(read(0), 4.);
    assert!(read(3) > 6.85);
    assert_eq!([read(12), read(18), read(11)], [1., 1., 1.]);
}
fn reload(s: [f32; 6]) -> u32 {
    chair_load(s[0], s[1], s[2], s[3], s[4], s[5])
}
#[test]
fn a_saved_lower_bearing_recovers_the_same_feet_load_and_view_and_rejects_an_invented_handover() {
    open();
    lower(3001);
    let state = std::array::from_fn(|i| chair_save(i as u32));
    let (x, y) = (actor_get(0), actor_get(1));
    chair_reset();
    assert_eq!(reload(state), 1);
    actor_restore(x, y, ROOM + 940.);
    frames(2, false);
    assert_eq!([actor_get(1), read(1), read(12)], [486., 2., 1.]);
    let mut lie = state;
    lie[0] = 4.;
    assert_eq!(reload(lie), 0);
    assert_eq!(read(1), 2.);
    lie = state;
    lie[2] = f32::NAN;
    assert_eq!(reload(lie), 0);
    examine(3000);
    examine(3002);
    assert_eq!(read(1), 3.);
}
