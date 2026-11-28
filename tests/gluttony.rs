use ninth_bell::{
    drag_to, grab, inspect, load_begin, load_commit, load_value, meter, pick, prop, release, reset,
    save, save_len, step,
};

fn select(id: u32) -> i32 {
    pick(prop(id, 1), prop(id, 2), 12.)
}
fn move_to(id: u32, x: f32, y: f32) {
    assert_eq!(
        select(id),
        id as i32,
        "handle {id} must be physically selectable"
    );
    grab(id as i32);
    drag_to(x, y);
    release();
}
fn dock(id: u32, to: u32) {
    move_to(id, prop(to, 1), prop(to, 2));
}
fn advance(s: usize) {
    for _ in 0..s * 60 {
        step(1. / 60.);
    }
}
fn checkpoint(scene: u32) {
    let data: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    reset(0);
    assert_eq!(load_begin(scene), 1);
    for (index, entry) in data.iter().enumerate() {
        assert_eq!(load_value(index as u32, *entry), 1);
    }
    assert_eq!(load_commit(), 1);
    for (index, entry) in data.iter().enumerate() {
        assert!((save(index as u32) - entry).abs() < 0.0001);
    }
}

#[test]
fn the_ration_chit_rises_only_where_the_caught_roof_water_lands() {
    reset(14);
    move_to(0, 517., 256.);
    move_to(1, 452., 304.);
    advance(2);
    assert!(meter(6) > 0.9);
    assert_eq!(meter(1), 0.);
    move_to(2, meter(4), 403.);
    advance(1);
    assert!(meter(1) > 0.4 && meter(1) < 0.66);
    checkpoint(14);
    advance(1);
    inspect(select(3));
    assert_eq!(meter(3), 1.);
}

#[test]
fn flour_weight_is_distinct_from_salt_and_the_bypass_washes_chaff_into_the_first_sieve() {
    reset(15);
    dock(0, 11);
    dock(1, 12);
    dock(4, 10);
    advance(2);
    assert_eq!(meter(7), 3.);
    assert!(meter(8) > 0.9);
    dock(3, 13);
    inspect(select(7));
    advance(2);
    assert!(meter(1) > 0.66);
    move_to(5, 620., 392.);
    dock(4, 1);
    advance(2);
    assert!(meter(4) > meter(5) + 0.20);
    inspect(select(8));
    assert_eq!(prop(9, 5), 0.);
    move_to(4, 680., 403.);
    dock(2, 1);
    advance(2);
    assert!((meter(4) - meter(5)).abs() < 0.045);
    checkpoint(15);
    inspect(select(6));
    inspect(select(9));
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_perforated_countercup_returns_to_the_spout_after_each_measured_serving() {
    reset(16);
    dock(0, 5);
    move_to(1, 428., 225.);
    advance(4);
    assert!(meter(1) > 0.9);
    assert_eq!(meter(0), 0.);
    dock(2, 8);
    let mut tipped = false;
    let mut returned = false;
    for _ in 0..600 {
        step(1. / 60.);
        tipped |= meter(2) > 0.91;
        returned |= tipped && meter(2) < 0.08;
    }
    assert!(tipped && returned);
    assert_eq!(meter(0), 1.);
    checkpoint(16);
    inspect(select(4));
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_false_watermark_does_not_seal_even_under_both_lamps() {
    reset(17);
    dock(0, 6);
    dock(1, 7);
    move_to(3, 653., 350.);
    move_to(4, 679., 327.);
    assert!(meter(4) > 0.72 && meter(5) > 0.78);
    inspect(5);
    assert_eq!(meter(3), 0.);
    move_to(1, 348., 300.);
    dock(2, 7);
    move_to(4, 679., 249.);
    assert_eq!(select(5), -1);
    checkpoint(17);
    move_to(4, 679., 327.);
    inspect(select(5));
    assert_eq!(meter(3), 1.);
}

#[test]
fn the_waste_race_returns_an_inverted_sheet_before_the_skimmer_can_catch_it() {
    reset(18);
    move_to(1, 348., 256.);
    let mut returned = false;
    for _ in 0..300 {
        step(1. / 60.);
        returned |= meter(8) > 0.;
    }
    assert!(returned);
    assert_eq!(meter(3), 0.);
    dock(0, 5);
    move_to(2, 445., 256.);
    move_to(3, 539., 256.);
    assert_eq!(meter(4), 0.);
    assert!(meter(5) > 0.95);
    advance(11);
    checkpoint(18);
    inspect(select(4));
    assert_eq!(meter(3), 1.);
}

#[test]
fn each_basin_must_physically_intercept_its_own_aperture_stream() {
    reset(19);
    move_to(6, 500., 255.);
    move_to(7, 704., 354.3);
    for (i, x) in [348., 495., 642.].into_iter().enumerate() {
        move_to(i as u32, x, 321.);
    }
    dock(3, 9);
    dock(4, 10);
    advance(4);
    assert!(meter(4) > 0.65 && meter(5) > 0.65);
    assert_eq!(meter(7), 0.);
    inspect(8);
    assert_eq!(meter(3), 0.);
    dock(5, 11);
    checkpoint(19);
    advance(4);
    inspect(select(8));
    assert_eq!(meter(3), 1.);
}

#[test]
fn the_press_exposes_a_one_sided_impression_until_the_two_loads_balance() {
    reset(20);
    move_to(0, 405., 336.);
    dock(1, 8);
    move_to(4, 719., 317.);
    advance(2);
    assert!(meter(4) < 0.2 && meter(5) > 0.75);
    assert_eq!(select(7), -1);
    move_to(2, 356., 280.);
    move_to(3, 591., 280.);
    advance(2);
    move_to(5, 679., 349.);
    checkpoint(20);
    inspect(7);
    assert_eq!(meter(3), 0.);
    dock(6, 9);
    inspect(select(7));
    assert_eq!(meter(3), 1.);
}
