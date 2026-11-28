use ninth_bell::circles::wrath::side::gunwale::{
    gunwale_load_begin, gunwale_load_end, gunwale_load_value, gunwale_read as f, gunwale_reset,
    gunwale_step,
};
use ninth_bell::physics::traverse::actor_reset;
use ninth_bell::{cancel, count, drag_to, grab, inspect, meter, prop, release, reset, step, visit};

fn key(k: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(k))
        .unwrap_or_else(|| panic!("missing material {k}"))
}
fn at(k: u16) -> (f32, f32) {
    let id = key(k);
    (prop(id, 1), prop(id, 2))
}
fn wait(frames: u32) {
    for _ in 0..frames {
        step(1. / 60.);
        gunwale_step(1. / 60.);
    }
}
fn place_actor(scene: u32, x: f32) {
    actor_reset(scene as f32 * 960. + x, 34. * 960. + 900.);
}
fn touch(scene: u32, k: u16) {
    let id = key(k);
    assert_eq!(prop(id, 6), 1.);
    place_actor(scene, prop(id, 1) - 11.);
    inspect(id as i32);
}
fn move_base(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn floats() {
    move_base(0, 367.5, 371.);
    move_base(1, 491., 350.);
    wait(340);
    assert!((meter(4) - meter(5)).abs() < 2.);
}
fn start() {
    gunwale_reset();
    reset(32);
    wait(6);
    assert!(f(13) > 75.);
    place_actor(32, 427.);
    inspect(key(3800) as i32);
    assert_eq!(f(16), 0.);
    touch(32, 3800);
    wait(4);
    assert_eq!(f(0), 0.);
    assert!(f(10) > 0.9 && f(9) < 0.);
    floats();
    touch(32, 3800);
    wait(133);
    assert_eq!(f(0), 1.);
    assert_eq!(visit(33), 1);
    touch(33, 3802);
    assert_eq!(f(1), 1.);
}
fn restore(s: [f32; 13], site: u32) -> u32 {
    gunwale_load_begin();
    for (i, v) in s.into_iter().enumerate() {
        assert_eq!(gunwale_load_value(i, v), 1);
    }
    gunwale_load_end(site)
}
fn carry(k: u16, x: f32, y: f32) {
    let id = key(k);
    place_actor(33, prop(id, 1) - 12.);
    grab(id as i32);
    assert_eq!(prop(id, 4), 1.);
    place_actor(33, x - 12.);
    drag_to(x, y);
    release();
}
#[test]
fn pressure_and_contact_decide_whether_the_same_hull_can_be_braced_from_the_bank() {
    start();
    let pending = std::array::from_fn(|i| f(i));
    assert_eq!(
        restore(pending, 32),
        0,
        "the east palm requires reaching the next bay"
    );
    assert_eq!(restore(pending, 33), 1);
    let loose = key(3805);
    place_actor(33, 142.);
    grab(loose as i32);
    drag_to(135., 373.);
    cancel();
    assert_eq!(prop(loose, 4), 0.);
    assert_eq!(at(3805), (149., 377.));
    assert_eq!(f(2), 0.);
    carry(3803, 11., 357.);
    assert_eq!(f(15), 4.);
    assert_eq!(f(2), 0.);
    visit(32);
    move_base(1, 491., 407.);
    move_base(0, 320., 371.);
    wait(330);
    assert_eq!(
        f(0),
        0.,
        "a returning head must lift the hull out of the fork"
    );
    visit(33);
    assert_eq!(prop(key(3803), 5), 0.);
}
fn check_return(ending: f32) {
    assert_eq!(f(4), 1.);
    assert!(f(5) < 0.015, "a covered inlet lets both boats dry");
    let expected = if ending == 1. { 111. } else { 23. };
    assert!((f(6) - expected).abs() < 1.);
    touch(33, 3807);
    assert_eq!(f(12), 1.);
    assert!(f(11) > 1.);
}
#[test]
fn the_perch_can_leave_the_punt_or_remain_in_a_creel_and_both_working_returns_survive_a_reload() {
    start();
    let offered = std::array::from_fn(|i| f(i));
    for (ending, source, receiver) in [(1., 3803, 3804), (2., 3805, 3806)] {
        assert_eq!(restore(offered, 33), 1);
        let (x, y) = at(receiver);
        carry(source, x, y);
        assert_eq!(f(2), ending);
        wait(155);
        let moving = std::array::from_fn(|i| f(i));
        assert!(f(4) > 0.3 && f(4) < 0.7);
        gunwale_reset();
        assert_eq!(restore(moving, 33), 1);
        wait(550);
        check_return(ending);
        let mut damaged = std::array::from_fn(|i| f(i));
        damaged[0] = 0.;
        assert_eq!(restore(damaged, 34), 0);
        assert_eq!(f(2), ending);
        visit(32);
        assert_eq!(prop(key(3800), 6), 0.);
        visit(33);
        wait(100);
        assert_eq!(f(12), 1.);
    }
}
