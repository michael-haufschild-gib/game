use ninth_bell::physics::traverse::{actor_get, actor_go, actor_reset, actor_restore, actor_tick};
use ninth_bell::{
    boardends_girl, boardends_move, boardends_restore, boardends_state, cancel, drag_to, grab,
    inspect, load_begin, load_commit, load_value, meter, prop, release, reset, save, save_len,
    step, visit,
};

const DOOR: f32 = 48. * 960.;
const PRESS: f32 = 55. * 960.;
const LIMIT: f32 = PRESS + 950.;

fn place(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}

fn dock(id: i32, peg: u32) { place(id, prop(peg, 1), prop(peg, 2)); }

fn rest(seconds: u32) {
    for _ in 0..seconds * 60 { step(1. / 60.); }
}

fn bear_door(written_west: bool) {
    reset(48);
    assert_eq!(boardends_restore(-1, 0, 0), 1);
    dock(1, 8);
    place(2, 518., 405.);
    rest(3);
    place(0, 398., 377.);
    rest(5);
    dock(3, 9);
    place(2, 518., 343.);
    rest(2);
    let west = if written_west { 4 } else { 5 };
    dock(west, 10);
    dock(9 - west, 11);
}

fn feet(x: f32) { actor_reset(DOOR + x, LIMIT); }

fn onto_roller() {
    let written = prop(4, 1);
    let bare = prop(5, 1);
    feet(written);
    assert_eq!(boardends_move(1, written, 392.), 1);
    assert_eq!(boardends_move(0, written, 392.), 1, "Mara can lay the written face back on its own cradle");
    assert_eq!(boardends_move(1, written, 392.), 1);
    feet(731.);
    assert_eq!(boardends_move(2, 743., 392.), 1);
    feet(bare);
    assert_eq!(boardends_move(3, bare, 392.), 1);
    assert_eq!(boardends_move(2, bare, 392.), 1, "the girl need not accept an abandoned lift");
    assert_eq!(boardends_move(3, bare, 392.), 1);
    feet(731.);
    assert_eq!(boardends_move(4, 743., 387.), 1);
}

#[test]
fn either_original_board_order_has_one_visible_owner_and_keeps_its_two_old_bearings() {
    for west in [true, false] {
        bear_door(west);
        let rests = [prop(4, 1), prop(5, 1)];
        feet(rests[0]);
        assert_eq!(boardends_move(1, rests[0], 392.), 0);
        assert_eq!([prop(4, 5), prop(5, 5)], [1., 1.]);
        grab(4);
        drag_to(500., 390.);
        cancel();
        inspect(6);
        let fields: Vec<_> = (0..save_len()).map(|field| (field, save(field))).collect();
        assert_eq!(fields.len(), 9);
        assert_eq!([prop(4, 5), prop(5, 5), prop(4, 6), prop(5, 6)], [0.; 4]);
        assert_eq!([prop(4, 4), prop(5, 4), meter(3)], [2., 2., 1.]);
        assert_eq!(load_begin(48), 1);
        for (field, value) in fields { assert_eq!(load_value(field, value), 1); }
        assert_eq!(load_commit(), 1);
        assert_eq!([prop(4, 1), prop(5, 1)], rests);
        feet(rests[1]);
        assert_eq!(boardends_move(1, rests[1], 392.), 0, "the blank board cannot stand for Lucia’s writing");
        onto_roller();
        assert_eq!([prop(4, 1), prop(5, 1)], rests);
    }
}

fn cross_unladen() {
    feet(734.);
    actor_go(DOOR + 850., 423., 0);
    let mut flew = false;
    for _ in 0..480 {
        actor_tick(1. / 120.);
        if (751. ..799.).contains(&(actor_get(0) - DOOR)) && actor_get(4) >= 3. {
            flew = true;
        }
    }
    assert!(flew && (actor_get(0) - DOOR - 850.).abs() < 1.);
}

#[test]
fn the_girl_bears_both_ends_while_mara_crosses_then_the_original_pair_goes_to_the_printer() {
    bear_door(true);
    inspect(6);
    onto_roller();
    boardends_girl(780., 423., 790., 389.);
    assert_eq!(boardends_move(5, 747., 389.), 0, "the girl was over the gap");
    boardends_girl(809., 423., 790., 389.);
    assert_eq!(boardends_move(5, 741., 383.), 0, "the far end was beyond her fingertips");
    assert_eq!(boardends_move(5, 747., 389.), 0, "stale contact was used twice");
    boardends_girl(809., 423., 790., 389.);
    assert_eq!(boardends_move(5, 747., 389.), 1);
    let held = boardends_state() as i32;
    assert_eq!(boardends_restore(held, 1, 1), 1);
    actor_restore(DOOR + 775., 423., LIMIT);
    boardends_girl(845., 423., 829., 386.);
    assert_eq!(boardends_move(6, 829., 386.), 0);
    cross_unladen();
    boardends_girl(845., 423., 829., 386.);
    assert_eq!(boardends_move(6, 829., 386.), 1);
    feet(891.);
    assert_eq!(boardends_move(7, 880., 391.), 1);
    assert_eq!(boardends_move(8, 880., 391.), 1);
    assert_eq!(boardends_restore(8, 3, 1), 1);
    assert_eq!(boardends_move(7, 880., 391.), 1, "the travelling pair can return to the sill");
    assert_eq!(boardends_move(8, 880., 391.), 1);
    visit(55);
    assert_eq!([prop(6, 5), prop(7, 5)], [0., 0.]);
    assert_eq!(boardends_move(9, 392., 404.), 0);
    actor_reset(PRESS + 407., LIMIT);
    assert_eq!(boardends_move(9, 392., 404.), 1);
    assert_eq!([prop(6, 5), prop(7, 5)], [1., 1.]);
    assert_eq!(boardends_move(9, 392., 404.), 0);
}

#[test]
fn past_story_turns_establish_the_last_known_support_and_rejection_preserves_the_current_load() {
    assert_eq!(boardends_restore(-1, 0, 0), 1);
    reset(55);
    assert_eq!(prop(6, 5), 1., "an archival journey lost its original bench");
    for (turns, expected) in [(1,4), (2,6), (3,7)] {
        assert_eq!(boardends_restore(-1, turns, 1), 1);
        assert_eq!(boardends_state(), expected);
    }
    assert_eq!(boardends_restore(8, 3, 1), 1);
    for (phase, turns, released) in [(1,3,1), (9,0,1), (7,3,0), (-2,0,1), (18,4,1)] {
        assert_eq!(boardends_restore(phase, turns, released), 0);
        assert_eq!(boardends_state(), 8);
    }
    assert_eq!(boardends_restore(9, 3, 1), 1);
    assert_eq!(prop(6, 5), 1.);
}
