use ninth_bell::circles::fraud::side::wicket::{
    wicket_get as field, wicket_load_begin, wicket_load_end, wicket_load_value, wicket_reset,
    wicket_saved, wicket_step,
};
use ninth_bell::physics::traverse::actor_reset;
use ninth_bell::{cancel, count, drag_to, grab, inspect, prop, release, visit};
fn go(scene: u32) {
    assert_eq!(visit(scene), 1);
    actor_reset(scene as f32 * 960. + 152., (scene + 1) as f32 * 960.);
}
fn fitting(kind: u16) -> u32 {
    (0..count())
        .find(|i| prop(*i, 0) == f32::from(kind))
        .unwrap_or_else(|| panic!("missing {kind}"))
}
fn move_to(k: u16, x: f32, y: f32) {
    let i = fitting(k);
    grab(i as i32);
    assert_eq!(prop(i, 4), 1.);
    drag_to(x, y);
    release();
}
fn join(k: u16, to: u16) {
    let i = fitting(to);
    move_to(k, prop(i, 1), prop(i, 2));
}
fn touch(k: u16) {
    inspect(fitting(k) as i32);
}
fn advance(n: u32) {
    for _ in 0..n {
        wicket_step(1. / 60.);
    }
}
fn paper() {
    wicket_reset();
    go(50);
    assert_eq!(prop(fitting(1401), 6), 0.);
    move_to(1400, 145., 404.);
    join(1401, 1403);
    assert_eq!(field(2), 1.);
}
fn accepted() {
    paper();
    move_to(1402, 238., 379.);
    advance(170);
    assert_eq!(field(5), 1.);
    touch(1404);
    go(53);
}
fn proved() {
    accepted();
    join(1404, 1407);
    move_to(1406, 821., 392.);
    touch(1409);
    assert_eq!(field(7), 1.);
    go(55);
}
fn roundtrip(s: [f32; 17], front: u32) -> u32 {
    wicket_load_begin();
    for (i, v) in s.into_iter().enumerate() {
        assert_eq!(wicket_load_value(i, v), 1);
    }
    wicket_load_end(front)
}
#[test]
fn the_indicator_can_turn_empty_and_a_low_tilt_gives_the_waste_back_to_its_caller() {
    wicket_reset();
    go(50);
    move_to(1402, 238., 379.);
    advance(120);
    assert_eq!(prop(fitting(1405), 4), 2.);
    assert_eq!(field(5), 0.);
    move_to(1400, 145., 404.);
    join(1401, 1403);
    move_to(1402, 170., 379.);
    advance(100);
    assert_eq!(field(2), 0.);
    assert_eq!(prop(fitting(1401), 5), 1.);
    assert_eq!(prop(fitting(1404), 5), 0.);
}
#[test]
fn cancellation_undoes_falling_paper_and_midflight_checkpoint_keeps_its_momentum() {
    paper();
    grab(fitting(1402) as i32);
    drag_to(238., 379.);
    advance(90);
    assert_eq!(field(5), 1.);
    assert_eq!(wicket_saved(5), 0.);
    cancel();
    assert_eq!(field(2), 1.);
    assert_eq!(field(3), 0.19);
    move_to(1402, 238., 379.);
    advance(12);
    let falling = std::array::from_fn(|i| wicket_saved(i));
    assert!(field(3) > 0.19 && field(4) > 0.);
    advance(180);
    let later = std::array::from_fn(|i| wicket_saved(i));
    assert_eq!(roundtrip(falling, 50), 1);
    advance(180);
    assert_eq!(std::array::from_fn::<_, 17, _>(|i| wicket_saved(i)), later);
}
#[test]
fn the_tally_fails_at_the_square_latch_and_a_half_open_drawer_cannot_prove_the_unbroken_crust() {
    accepted();
    join(1404, 1408);
    assert_eq!(field(5), 2.);
    move_to(1406, 821., 392.);
    touch(1409);
    assert_eq!(field(6), 0.13);
    assert_eq!(field(7), 0.);
    join(1404, 1407);
    move_to(1406, 821., 392.);
    touch(1409);
    assert_eq!(field(7), 1.);
    let proven = std::array::from_fn(|i| wicket_saved(i));
    assert_eq!(roundtrip(proven, 52), 0);
    let mut forged = proven;
    forged[5] = 1.;
    assert_eq!(roundtrip(forged, 55), 0);
    assert_eq!(field(7), 1.);
}
fn fit(which: u8) {
    let outside = which == 1;
    join(1410, if outside { 1411 } else { 1412 });
    move_to(1413, 184., if outside { 344. } else { 406. });
    advance(180);
    touch(1415);
    touch(1416);
    assert_eq!(
        field(14),
        0.,
        "The projecting desk and awning both need the working stool"
    );
    move_to(1414, if outside { 105. } else { 220. }, 398.);
    touch(1416);
    assert_eq!(
        field(14),
        0.,
        "She waits for the clerk to take the other end"
    );
    touch(1415);
    advance(100);
    touch(1416);
    assert_eq!(field(14), f32::from(which));
}
#[test]
fn both_physically_supported_public_arrangements_survive_the_walk_into_the_square() {
    for which in [1, 2] {
        proved();
        fit(which);
        advance(45);
        assert!(field(15) > 0. && field(15) < 1.);
        let saved = std::array::from_fn(|i| wicket_saved(i));
        assert_eq!(roundtrip(saved, 55), 1);
        advance(480);
        assert_eq!(field(15), 1.);
        go(63);
        assert_eq!(prop(fitting(1417), 5), 1.);
        assert_eq!(prop(fitting(1417), 1), if which == 1 { 154. } else { 235. });
    }
}
