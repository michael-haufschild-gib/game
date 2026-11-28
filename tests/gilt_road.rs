use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin_width, load_commit, load_value, meter, prop,
    release, reset, save, save_len, step,
};

fn seconds(frames: u32) {
    for _ in 0..frames {
        step(1.0 / 60.0);
    }
}
fn place(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn write(fields: &[f32]) -> u32 {
    assert_eq!(load_begin_width(21, fields.len() as u32), 1);
    for (i, v) in fields.iter().copied().enumerate() {
        assert_eq!(load_value(i as u32, v), 1);
    }
    load_commit()
}

#[test]
fn a_running_weighhouse_resumes_at_the_same_spoke_with_its_momentum() {
    reset(21);
    seconds(85);
    let start = meter(10);
    assert!(start > 4.0 && meter(11) > 3.0);
    let record: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    seconds(42);
    let later = [meter(10), meter(11)];
    reset(21);
    assert_eq!(write(&record), 1);
    seconds(42);
    assert!((meter(10) - later[0]).abs() < 0.002 && (meter(11) - later[1]).abs() < 0.002);
    let before = meter(10);
    grab(3);
    seconds(25);
    let during = meter(10);
    cancel();
    assert!((during - before).abs() > 0.2 && (meter(10) - during).abs() < 0.001);
    assert_eq!(prop(3, 4), 2.0);
}

#[test]
fn the_loaded_bowls_reverse_the_drum_and_the_recovered_receipt_stops_it_on_its_actual_tooth() {
    reset(21);
    let original: Vec<_> = (0..8).map(|i| save(i)).collect();
    assert_eq!(write(&original), 1);
    place(0, 375., 326.);
    place(1, 571., 326.);
    place(2, 481.4, 285.);
    place(3, 290., 400.);
    seconds(120);
    place(3, prop(0, 1), prop(0, 2) + 30.);
    seconds(110);
    assert!(meter(11) > 2.0);
    place(4, prop(1, 1), prop(1, 2) + 30.);
    seconds(160);
    assert!(meter(11) < -1.0);
    inspect(5);
    let stopped = meter(10);
    seconds(120);
    assert_eq!(meter(10), stopped);
    assert_eq!(meter(11), 0.);
    let legacy: Vec<_> = (0..8).map(|i| save(i)).collect();
    assert_eq!(write(&legacy), 1);
    seconds(120);
    assert_eq!(meter(3), 1.);
    assert_eq!(prop(5, 6), 0.);
    assert_eq!(meter(11), 0.);
}
