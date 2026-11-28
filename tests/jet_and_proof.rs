use ninth_bell::{
    drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release, reset, save,
    save_len, step,
};

fn shift(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}

fn run(seconds: u32) {
    for _ in 0..60 * seconds {
        step(1. / 60.);
    }
}

fn reload() {
    let record: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    reset(0);
    assert_eq!(load_begin(59), 1);
    for (i, field) in record.iter().enumerate() {
        assert_eq!(load_value(i as u32, *field), 1);
    }
    assert_eq!(load_commit(), 1);
}

#[test]
fn the_header_divides_at_the_cup_lip_and_the_stopped_press_releases_no_water() {
    reset(59);
    shift(0, 340., 259.);
    shift(0, 605., 259.);
    shift(1, 455., 365.);
    shift(3, 701., 324.);
    run(1);
    assert_eq!((meter(9), meter(10)), (0., 0.));
    shift(2, 651., 292.);
    assert!((meter(10) / meter(6) - 0.315).abs() < 0.001);
    run(1);
    let right = prop(8, 2);
    assert!(right < 400. && prop(7, 2) == 404.);
    reload();
    assert!((prop(8, 2) - right).abs() < 0.001 && meter(12) > 0.);
    shift(3, 701., 381.);
    assert_eq!(meter(6), 0.);
    assert!(meter(12) > 0. && meter(11) == 0.);
    run(1);
    assert!(prop(8, 2) > right);
    shift(2, 633., 292.);
    shift(3, 701., 324.);
    run(6);
    assert_eq!(prop(4, 6), 1.);
    inspect(4);
    reload();
    assert_eq!(meter(3), 1.);
    assert!([6, 9, 10, 11, 12].into_iter().all(|i| meter(i) == 0.));
}
