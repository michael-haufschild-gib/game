use ninth_bell::{drag_to, grab, inspect, meter, prop, release, reset, restore, step, visit};

#[test]
fn passing_neighboring_scenery_keeps_the_live_load_and_completed_seat_intact() {
    reset(0);
    grab(0);
    drag_to(prop(1, 1), prop(1, 2));
    release();
    step(0.1);
    let water = meter(1);
    assert!(water > 0.0 && water < 0.1);
    assert_eq!(visit(1), 1);
    grab(0);
    drag_to(410.0, 400.0);
    release();
    inspect(1);
    assert_eq!(meter(3), 1.0);
    assert_eq!(visit(0), 1);
    assert_eq!(meter(1), water);
    assert_eq!(prop(0, 4), 2.0);
    step(0.1);
    assert!(meter(1) > water);
    assert_eq!(visit(1), 1);
    assert_eq!(meter(3), 1.0);
    assert!(prop(1, 3) < -1.5);
}

#[test]
fn restoring_a_parked_room_replaces_just_its_old_copy() {
    reset(1);
    grab(0);
    drag_to(410.0, 400.0);
    release();
    inspect(1);
    assert_eq!(visit(0), 1);
    grab(0);
    drag_to(381.0, 207.0);
    assert_eq!(restore(1, 0.0, 0.0, 0.0, 0.0), 1);
    assert_eq!(meter(3), 0.0);
    assert_eq!(visit(0), 1);
    assert_eq!(prop(0, 4), 1.0);
    assert_eq!(prop(0, 1), 381.0);
    assert_eq!(visit(9999), 0);
    assert_eq!(prop(0, 1), 381.0);
    assert_eq!(visit(1), 1);
    assert_eq!(prop(0, 1), 290.0);
}
