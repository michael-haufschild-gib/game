use ninth_bell::{
    cancel, count, drag_to, grab, inspect, meter, pick, prop, release, reset, restore, save, step,
};

fn advance(seconds: u16) {
    for _ in 0..u32::from(seconds) * 60 {
        step(1.0 / 60.0);
    }
}

fn select(id: u32) -> i32 {
    pick(prop(id, 1), prop(id, 2), 18.0)
}

fn hang_weight() {
    grab(select(0));
    drag_to(prop(1, 1), prop(1, 2));
    release();
}

#[test]
fn load_opens_gate_and_conserves_water_while_the_register_floats() {
    reset(0);
    assert_eq!(count(), 4);
    let initial_feeder = meter(7);
    let floor = prop(3, 2);
    advance(1);
    assert_eq!(select(3), -1);
    inspect(3);
    assert_eq!(meter(3), 0.0);
    hang_weight();
    step(0.1);
    assert!(meter(2) > 0.0 && meter(2) < 1.0);
    assert!(meter(6) > 0.0);
    advance(4);
    let well_fraction = meter(1);
    let well_capacity = 2.45 / 3.0;
    assert!((2.0 * (initial_feeder - meter(7)) - well_fraction * well_capacity).abs() < 0.001);
    assert!(prop(3, 2) < floor - 80.0);
    assert_eq!(meter(3), 0.0);
    inspect(select(3));
    assert_eq!(meter(3), 1.0);
}

#[test]
fn dropped_ballast_returns_down_the_sill_and_cancel_preserves_its_hook() {
    reset(0);
    let home = [prop(0, 1), prop(0, 2)];
    grab(select(0));
    drag_to(710.0, 194.0);
    release();
    step(0.1);
    assert!(prop(0, 2) > 194.0);
    advance(12);
    assert!((prop(0, 1) - home[0]).abs() < 0.1);
    assert!((prop(0, 2) - home[1]).abs() < 0.1);
    assert_eq!(meter(2), 0.0);
    hang_weight();
    advance(1);
    grab(select(0));
    drag_to(300.0, 210.0);
    cancel();
    assert_eq!(prop(0, 4), 2.0);
    assert_eq!(prop(0, 2), prop(1, 2));
}

#[test]
fn partial_lever_checkpoint_survives_reload_and_rejects_impossible_state() {
    reset(0);
    hang_weight();
    step(0.1);
    let snapshot = [save(0), save(1), save(2), save(3)];
    reset(1);
    assert_eq!(
        restore(0, snapshot[0], snapshot[1], snapshot[2], snapshot[3]),
        1
    );
    assert_eq!(prop(0, 4), 2.0);
    assert!((meter(1) - snapshot[1]).abs() < 0.001);
    assert_eq!(restore(0, 1.0, 0.1, 0.3, 1.0), 0);
    assert_eq!(restore(1, f32::NAN, 0.0, 0.0, 0.0), 0);
    assert_eq!(prop(0, 4), 2.0);
    advance(4);
    inspect(select(3));
    assert_eq!(meter(3), 1.0);
}
