use ninth_bell::{
    drag_to, grab, inspect, load_begin, load_commit, load_value, meter, pick, prop, release, reset,
    save, save_len, step,
};

fn shift(id: u32, x: f32, y: f32) {
    let chosen = pick(prop(id, 1), prop(id, 2), 10.);
    assert_eq!(
        chosen, id as i32,
        "grip {id} must be available at its painted coordinates"
    );
    grab(chosen);
    assert_eq!(prop(id, 4), 1.);
    drag_to(x, y);
    release();
}
fn dock(id: u32, to: u32) {
    shift(id, prop(to, 1), prop(to, 2));
}
fn frames(count: usize) {
    for _ in 0..count {
        step(1. / 60.);
    }
}
fn reload(room: u32) {
    let values: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    reset(0);
    assert_eq!(load_begin(room), 1);
    for (i, value) in values.iter().enumerate() {
        assert_eq!(load_value(i as u32, *value), 1);
    }
    assert_eq!(load_commit(), 1);
    for (i, value) in values.iter().enumerate() {
        assert_eq!(save(i as u32), *value);
    }
}

#[test]
fn a_wide_wick_leaves_the_thread_frosted_while_a_focused_wick_copies_its_bends_into_the_witness() {
    reset(56);
    dock(2, 4);
    shift(0, 421., 362.);
    frames(450);
    assert!(prop(7, 3) > 0.94);
    assert_eq!(meter(4), 0.);
    shift(1, 295., 280.);
    for x in [421., 469., 521.] {
        shift(0, x, 362.);
        frames(360);
    }
    assert_eq!(meter(4), 7.);
    inspect(3);
    assert_eq!(meter(3), 0.);
    reload(56);
    shift(0, 577., 362.);
    frames(360);
    inspect(3);
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_parked_spoon_can_hold_the_remembered_room_only_with_level_feet_and_the_second_mirror() {
    reset(57);
    let pendulum = prop(7, 1);
    frames(60);
    assert!((prop(7, 1) - pendulum).abs() > 18.);
    shift(4, 669., 375.);
    let held = prop(7, 1);
    frames(60);
    assert_eq!(prop(7, 1), held);
    shift(0, 436., 386.);
    shift(1, 524., 386.);
    shift(2, 480., 255.);
    assert!(meter(4).abs() < 0.02);
    inspect(5);
    assert_eq!(meter(3), 0.);
    let a = ((-65.0_f32).atan2(129.) + 40.0_f32.atan2(86.)) / 2.;
    shift(3, 609. + 34. * a.cos(), 288. + 34. * a.sin());
    reload(57);
    inspect(5);
    assert_eq!(meter(3), 1.);
}

#[test]
fn loading_the_disconnected_floe_cannot_free_the_rope_but_a_shoe_retains_the_tipped_connected_sheet()
 {
    reset(58);
    shift(1, 300., 350.);
    frames(150);
    assert!(meter(5) > 1.5);
    assert!(meter(4) < 10.);
    dock(2, 6);
    assert_eq!(prop(2, 4), 0.);
    shift(0, 627., 392.);
    shift(1, 402., 355.);
    frames(180);
    assert!(meter(4) > 22.);
    dock(2, 6);
    shift(1, 616., 352.);
    shift(0, 290., 392.);
    frames(180);
    assert!(meter(4) > 17.);
    reload(58);
    inspect(3);
    assert_eq!(meter(3), 1.);
}

#[test]
fn reflected_pins_move_with_the_window_but_only_the_real_square_hinge_takes_the_captured_meltwater()
{
    reset(59);
    shift(0, 365., 259.);
    let apparent = meter(4);
    let hinge = meter(5);
    shift(0, 590., 259.);
    assert!((meter(4) - apparent).abs() > 80.);
    assert_eq!(meter(5), hinge);
    dock(1, 6);
    shift(2, 633., 292.);
    shift(3, 701., 324.);
    frames(270);
    assert!(meter(1) > 0.85 && meter(2) < 0.);
    assert!((meter(1) + meter(7) + meter(8) - 1.).abs() < 0.001);
    inspect(4);
    assert_eq!(meter(3), 0.);
    dock(1, 5);
    reload(59);
    frames(180);
    assert!(meter(2) > 0.97);
    inspect(4);
    assert_eq!(meter(3), 1.);
}

#[test]
fn raised_mismatched_type_prints_high_spots_and_the_whole_row_returns_after_its_furniture_is_squared()
 {
    reset(60);
    dock(0, 9);
    dock(1, 8);
    dock(2, 10);
    dock(3, 11);
    dock(4, 12);
    dock(5, 13);
    shift(6, 649., 247.);
    assert!(meter(7) > 3.);
    assert!(meter(4) > 0. && meter(4) < 31.);
    inspect(7);
    assert_eq!(meter(3), 0.);
    shift(0, 291., 280.);
    dock(1, 9);
    dock(0, 8);
    shift(6, 457., 247.);
    reload(60);
    shift(6, 649., 247.);
    assert_eq!(meter(4), 31.);
    inspect(7);
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_split_beam_preserves_the_kitchen_and_only_the_loaded_full_beam_releases_it_permanently() {
    reset(61);
    inspect(8);
    shift(9, 743., 397.);
    dock(1, 4);
    shift(0, 462., 284.);
    frames(420);
    assert!((meter(2) - 0.5).abs() < 0.01 && meter(4) > 0.49);
    assert_eq!(meter(0), 0.);
    shift(1, 296., 389.);
    shift(0, 589., 284.);
    frames(420);
    assert!(meter(0) > 0.9);
    assert_eq!(meter(8), 0.);
    dock(1, 4);
    frames(90);
    assert_eq!(meter(8), 1.);
    assert_eq!(meter(4), 0.);
    reload(61);
    assert_eq!(prop(0, 6), 0.);
    assert_eq!(prop(5, 4), 0.);
    inspect(3);
    assert_eq!(meter(3), 0.);
    let a = ((-66.0_f32).atan2(58.) + 6.0_f32.atan2(71.)) / 2.;
    shift(2, 618. + 35. * a.cos(), 346. + 35. * a.sin());
    inspect(3);
    assert_eq!(meter(3), 1.);
}

#[path = "treachery/lantern.rs"]
mod lantern;

#[path = "treachery/press.rs"]
mod printing;
