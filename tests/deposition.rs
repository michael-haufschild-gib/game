use ninth_bell::{
    cancel, deposition_restore, deposition_value, drag_to, grab, inspect, load_begin, load_commit,
    load_value, meter, physics::traverse::actor_reset, prop, release, save, save_len, step, visit,
};
const DATUM: f32 = 368.7;
fn walk_into(scene: u32) {
    actor_reset(scene as f32 * 960. + 420., 35. * 960.);
    assert_eq!(visit(scene), 1);
}
fn move_part(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn onto(id: i32, other: u32) {
    move_part(id, prop(other, 1), prop(other, 2));
}
fn pass(seconds: u32) {
    for _ in 0..seconds * 60 {
        step(1. / 60.);
    }
}
fn record() -> [f32; 3] {
    [
        deposition_value(0),
        deposition_value(1),
        deposition_value(2),
    ]
}
fn load_paper([place, tide, print]: [f32; 3]) {
    assert_eq!(deposition_restore(place, tide, print), 1);
}
fn roundtrip(scene: u32) {
    let paper = record();
    let fields: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    let before = meter(3);
    load_paper([0., -1., -1.]);
    assert_eq!(load_begin(scene), 1);
    for (i, v) in fields.into_iter().enumerate() {
        assert_eq!(load_value(i as u32, v), 1);
    }
    assert_eq!(load_commit(), 1);
    load_paper(paper);
    assert_eq!(record(), paper);
    assert_eq!(meter(3), before);
}
fn recover_box() {
    walk_into(31);
    move_part(0, 340., 402.);
    onto(1, 6);
    pass(3);
    inspect(3);
    assert_eq!(record()[0], 0., "an unbraced box has yet to open");
    onto(2, 7);
    inspect(3);
    assert_eq!(record(), [1., -1., -1.]);
    roundtrip(31);
}
fn sail() {
    move_part(0, 367.5, 371.);
    move_part(1, 491., 350.);
    pass(5);
    move_part(2, 582., 349.);
    move_part(0, 415., 371.);
    pass(4);
    inspect(6);
    assert_eq!(meter(3), 1.);
}
fn expose_cord() {
    onto(0, 5);
    onto(1, 3);
    move_part(2, 707., 380.);
    pass(4);
    inspect(6);
    assert_eq!(meter(3), 1.);
}
fn light_and_level() {
    onto(3, 5);
    move_part(0, 406.5, 380.);
    move_part(1, 472., 369.5);
    pass(4);
    move_part(2, 378., 371.);
}

fn press_at_unequal_head() {
    walk_into(32);
    assert_eq!(prop(7, 5), 1.);
    let high = meter(4);
    onto(7, 3);
    assert_eq!(record(), [1., high, -1.]);
    assert!((high - DATUM).abs() > 30.);
    roundtrip(32);
    sail();
    walk_into(33);
    expose_cord();
    onto(8, 9);
    assert!((record()[2] - DATUM).abs() > 8.);
    roundtrip(33);
}

#[test]
fn dry_unequal_and_corrected_pressings_survive_parked_rooms_and_distinct_checkpoint_stages() {
    recover_box();
    press_at_unequal_head();
    walk_into(34);
    light_and_level();
    onto(8, 9);
    assert_eq!(record()[0], 2.);
    inspect(4);
    assert_eq!(
        meter(3),
        0.,
        "misregistered ninth print opened the testimony"
    );
    roundtrip(34);
    move_part(8, 490., 389.);
    walk_into(32);
    assert_eq!(
        meter(3),
        1.,
        "returning through the finished lock lost its crossing"
    );
    onto(7, 4);
    assert!((record()[1] - DATUM).abs() < 2. && record()[2] == -1.);
    roundtrip(32);
    walk_into(33);
    onto(8, 9);
    assert!((record()[2] - DATUM).abs() < 1.0);
    roundtrip(33);
    walk_into(34);
    onto(8, 9);
    roundtrip(34);
    assert_eq!(prop(4, 6), 1.);
    inspect(4);
    assert_eq!(meter(3), 1.);
    assert_eq!(record()[0], 3.);
    assert_eq!(
        prop(8, 5),
        0.,
        "a filed original was duplicated onto the witness gauge"
    );
    roundtrip(34);
}

#[test]
fn a_cancelled_transfer_never_wets_or_duplicates_the_rubbing_and_invalid_restore_is_atomic() {
    load_paper([1., -1., -1.]);
    walk_into(32);
    grab(7);
    drag_to(prop(3, 1), prop(3, 2));
    assert_eq!(prop(7, 4), 1.);
    assert_eq!(
        record(),
        [1., -1., -1.],
        "a save while being carried recorded a premature stamp"
    );
    cancel();
    assert_eq!(record(), [1., -1., -1.]);
    walk_into(33);
    assert_eq!(prop(8, 5), 1.);
    expose_cord();
    onto(8, 9);
    assert_eq!(record()[2], -1., "dry paper took a suspended silt print");
    load_paper([2., DATUM, DATUM + 1.]);
    walk_into(32);
    assert_eq!(
        prop(7, 5),
        0.,
        "a pinned physical sheet was also in the other room"
    );
    walk_into(34);
    grab(8);
    drag_to(502., 390.);
    assert_eq!(prop(8, 4), 1.);
    cancel();
    assert_eq!(prop(8, 1), prop(9, 1));
    let last = record();
    assert_eq!(deposition_restore(3., 320., 389.), 0);
    assert_eq!(deposition_restore(1., f32::NAN, -1.), 0);
    assert_eq!(record(), last);
}
