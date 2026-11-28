use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin_width, load_commit, load_value, meter, prop,
    release, reset, save, save_len, step,
};

fn frames(count: u32) {
    for _ in 0..count {
        step(1. / 60.);
    }
}
fn move_vane(x: f32, y: f32) {
    grab(0);
    drag_to(x, y);
    release();
}
fn record() -> Vec<f32> {
    (0..save_len()).map(|field| save(field)).collect()
}
fn load(scene: u32, row: &[f32]) -> bool {
    if load_begin_width(scene, row.len() as u32) == 0 {
        return false;
    }
    for (i, &v) in row.iter().enumerate() {
        if load_value(i as u32, v) == 0 {
            return false;
        }
    }
    load_commit() != 0
}
fn after_vane(y: f32) {
    reset(7);
    move_vane(498., y);
    inspect(1);
    for _ in 0..230 {
        frames(1);
        if meter(8) == 2. && prop(1, 1) < 449. {
            return;
        }
    }
    panic!("The scarf never travelled downstream of the vane");
}

#[test]
fn a_fabric_already_clear_of_the_vane_keeps_its_height_and_velocity_after_a_late_tug() {
    after_vane(247.);
    let passed = record();
    let y = prop(1, 2);
    frames(12);
    let expected = [prop(1, 2), prop(1, 3)];
    frames(100);
    assert_eq!(prop(2, 6), 1.);
    assert!(load(7, &passed));
    move_vane(550., 350.);
    assert_eq!(prop(1, 2), y);
    frames(12);
    assert_eq!([prop(1, 2), prop(1, 3)], expected);
    frames(100);
    assert_eq!(prop(2, 6), 1.);
    after_vane(350.);
    move_vane(498., 247.);
    frames(100);
    assert_eq!(prop(2, 6), 0.);
    let caught = prop(1, 2);
    inspect(1);
    assert_eq!(
        prop(1, 2),
        caught,
        "pay the scarf out from its actual position in the net"
    );
    frames(190);
    assert_eq!(prop(2, 6), 1.);
}

#[test]
fn an_abandoned_handle_and_a_reopened_checkpoint_keep_the_flight_since_pickup() {
    after_vane(247.);
    let start = prop(1, 1);
    grab(0);
    drag_to(565., 338.);
    frames(14);
    let now = [prop(1, 1), prop(1, 2), prop(1, 3)];
    let held = record();
    assert!(now[0] < start - 25.);
    cancel();
    assert_eq!([prop(1, 1), prop(1, 2), prop(1, 3)], now);
    assert_eq!((prop(0, 1), prop(0, 2)), (498., 247.));
    reset(7);
    assert!(load(7, &held));
    assert_eq!([prop(1, 1), prop(1, 2), prop(1, 3)], now);
    assert_eq!((prop(0, 1), prop(0, 2)), (498., 247.));
    frames(120);
    assert_eq!(prop(2, 6), 1.);
}

#[test]
fn interrupted_six_field_flights_resume_from_their_recorded_current()
{
    reset(7);
    assert!(load(7, &[498., 247., 2., 0.74, 247., 0.]));
    assert!((prop(1, 2) - 310.).abs() < 5.);
    assert!(prop(1,3) < -0.6);
    move_vane(417., 330.);
    frames(180);
    assert_eq!(prop(2, 6), 1.);
}

#[test]
fn an_old_deep_net_can_be_emptied_and_a_damaged_record_cannot_reopen_a_claimed_delivery() {
    reset(7);
    assert!(load(7, &[580., 247., 3., 0., 435., 0.]));
    assert_eq!(prop(1, 2), 435.);
    inspect(1);
    assert_eq!(prop(1, 2), 435.);
    assert!(load(7, &[425., 339., 4., 0., 303., 1.]));
    assert_eq!(meter(3), 1.);
    assert_eq!(prop(2, 6), 0.);
    assert!(!load(7, &[498., 247., 2., 0.74, 199., 0.]));
    assert_eq!(meter(3), 1.);
}

#[test]
fn ordinary_station_cancel_and_mid_grip_checkpoint_still_restore_the_unworked_handle() {
    reset(8);
    let y = prop(0, 2);
    let initial = record();
    grab(0);
    drag_to(403., 325.);
    assert!((prop(0, 2) - y).abs() > 10.);
    let held = record();
    assert_eq!(held, initial);
    cancel();
    assert_eq!(prop(0, 2), y);
    assert!(load(8, &held));
    assert_eq!(prop(0, 2), y);
}
