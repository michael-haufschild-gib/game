use ninth_bell::circles::lust::side::promptwalk::{
    promptwalk_load_begin, promptwalk_load_end, promptwalk_load_value, promptwalk_mark as mark,
    promptwalk_read as read, promptwalk_reset, promptwalk_saved,
};
use ninth_bell::{cancel, count, drag_to, grab, prop, release, visit};
const FIELDS: usize = 48;
fn part(kind: u16) -> i32 {
    let Some(id) = (0..count()).find(|&i| prop(i, 0) == f32::from(kind)) else {
        panic!("Missing recording material {kind} in the active gallery");
    };
    id as i32
}
fn pull(kind: u16, x: f32, y: f32) {
    grab(part(kind));
    drag_to(x, y);
    release();
}
fn clean() {
    visit(8);
    pull(1900, 829., 347.);
    pull(1901, 861., 332.);
    pull(1901, 926., 332.);
}
fn begin(side: u8) {
    promptwalk_reset();
    clean();
    let (x, y) = if side == 1 {
        (805., 303.)
    } else {
        (908., 306.)
    };
    pull(1902, x, y);
    visit(9);
}
fn record() -> [f32; FIELDS] {
    std::array::from_fn(|i| promptwalk_saved(i as u32))
}
fn load(r: [f32; FIELDS], f: u32) -> u32 {
    promptwalk_load_begin();
    for (i, n) in r.into_iter().enumerate() {
        assert_eq!(promptwalk_load_value(i, n), 1);
    }
    promptwalk_load_end(f)
}
#[test]
fn a_leaf_that_hits_the_jamb_prints_the_blow_and_one_starved_of_travel_cannot_print_the_fold() {
    promptwalk_reset();
    visit(8);
    pull(1901, 926., 332.);
    assert_eq!(read(3), 2.);
    let collision = mark(2, 17);
    assert!(collision > 0.8);
    pull(1900, 862., 347.);
    assert_eq!(
        mark(2, 17),
        collision,
        "moving the shoe cannot doctor an old recording"
    );
    pull(1901, 861., 332.);
    pull(1901, 926., 332.);
    assert_eq!(read(3), 1.);
    assert_eq!(mark(2, 15), 0.);
    clean();
    assert_eq!(read(3), 3.);
    assert!(mark(2, 15) < -0.60);
    assert!(mark(2, 17).abs() < 0.05);
    pull(1902, 851., 333.);
    assert_eq!(read(11), 0.);
    assert_eq!(prop(part(1902) as u32, 6), 1.);
}
#[test]
fn turning_either_cuff_preserves_the_same_hook_and_the_two_needles_share_one_hammer() {
    for cuff in [1, 2] {
        begin(cuff);
        assert_eq!(read(11), f32::from(cuff));
        pull(1906, 928., 405.);
        assert_eq!(read(12), 0.);
        assert!(mark(1, 21) > 0.55);
        assert_eq!(mark(1, 27), 0.);
        assert_writing_on_the_brace();
        let edge = mark(2, 15);
        visit(8);
        pull(1900, 800., 347.);
        pull(1901, 861., 332.);
        pull(1901, 926., 332.);
        assert_eq!(
            mark(2, 15),
            edge,
            "the delivered mark remains after the door is worked again"
        );
        assert_eq!(read(11), f32::from(cuff));
    }
}
fn assert_writing_on_the_brace() {
    pull(1905, 855., 443.);
    assert_eq!(mark(1, 27), 0., "the needle must pass over new paper");
    pull(1906, 834., 405.);
    pull(1906, 928., 405.);
    assert_eq!(read(12), 1.);
    assert!((mark(0, 20) - mark(1, 20)).abs() < 0.06);
    assert_eq!(mark(0, 27), 0.);
    assert!(mark(1, 27) > 0.70 && mark(1, 33) > 0.45);
}
fn assert_rejected(fields: [f32; FIELDS], front: u32) {
    let before = record();
    assert_eq!(load(fields, front), 0);
    assert_eq!(record(), before);
}
#[test]
fn moving_the_bridge_halfway_through_a_pull_cannot_write_backwards_and_cancelling_preserves_the_sheet()
 {
    begin(1);
    pull(1906, 902., 405.);
    let partial = record();
    pull(1905, 855., 443.);
    pull(1906, 928., 405.);
    assert!(mark(1, 33) > 0.45);
    assert_eq!(mark(1, 27), 0.);
    assert_eq!(read(12), 0.);
    assert_eq!(load(partial, 9), 1);
    grab(part(1906));
    drag_to(834., 405.);
    assert_eq!(read(7), 0.);
    assert_eq!(record(), partial);
    cancel();
    assert_eq!(read(7), 31.);
    assert_eq!(record(), partial);
    assert_rejected(partial, 8);
    let mut fabricated = partial;
    fabricated[7] = 1.;
    assert_rejected(fabricated, 9);
}
