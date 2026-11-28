use ninth_bell::{
    cancel, chapel_air, drag_to, grab, inspect, load_begin_at, load_commit, load_value, meter,
    prop, release, reset, save, save_len, save_phase, step, visit,
};
const COUNT: usize = 180;
const NAVE: usize = 198;
const FRAME: f32 = 1. / 60.;
fn install(record: &[f32], phase: f32) -> bool {
    if load_begin_at(36, record.len() as u32, phase) == 0 {
        return false;
    }
    for (i, x) in record.iter().enumerate() {
        if load_value(i as u32, *x) == 0 {
            return false;
        }
    }
    load_commit() == 1
}
fn old(controls: [f32; 3], density: f32) -> [f32; 7] {
    [
        controls[0],
        controls[1],
        controls[2],
        (-24.0_f32 / 324.).atan(),
        density,
        1.,
        0.,
    ]
}
fn shift(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn frames(n: usize) {
    for _ in 0..n {
        step(FRAME);
    }
}
fn state() -> Vec<f32> {
    (0..save_len()).map(|i| save(i)).collect()
}
fn gallery() -> [f32; NAVE] {
    let ptr = chapel_air();
    assert!(
        !ptr.is_null(),
        "a retained chapel must publish both the smoke and the straight-ray samples"
    );
    // SAFETY: The public gallery snapshot holds exactly NAVE floats in thread-local
    // storage. They are immediately copied; no call or borrow survives the copy.
    unsafe { *ptr.cast::<[f32; NAVE]>() }
}
fn centre_x(cloud: &[f32]) -> f32 {
    let sum: f32 = cloud.iter().sum();
    cloud
        .iter()
        .enumerate()
        .map(|(i, k)| k * (315. + (i % 18) as f32 * 24.))
        .sum::<f32>()
        / sum
}
#[test]
fn the_sliding_shutter_emits_at_its_own_lip_and_the_open_door_carries_soot_westward() {
    let passage = |door: f32| {
        assert!(install(&old([0.18, 0.85, door], 0.), 0.));
        step(1. / 120.);
        let first = gallery();
        assert!(first[8 * 18 + 7] > 0.02 && first[4 * 18 + 10] == 0.);
        assert!(first[8 * 18 + 4] > 0.01 && first[8 * 18 + 3] == 0.);
        frames(95);
        gallery()
    };
    let quiet = passage(0.);
    let gust = passage(1.);
    assert!(centre_x(&quiet[..COUNT]) > centre_x(&gust[..COUNT]) + 12.);
    assert!(
        gust[..5 * 18].iter().sum::<f32>() > 0.015,
        "smoke failed to rise above the low cross-door"
    );
    shift(1, 404., 372.);
    let previous = gallery();
    assert_eq!(
        previous, gust,
        "closing the mouth should leave suspended soot in place"
    );
    frames(20);
    assert!(gallery()[8 * 18 + 7] < previous[8 * 18 + 7]);
}

#[test]
fn a_clear_but_untraced_ray_and_a_buried_card_both_fail_before_the_book_shows_its_hole() {
    for (density, trace) in [(0., false), (0.75, true), (0.062, true)] {
        assert!(install(&old([1., 0.12, 0.], density), 0.));
        let prints = gallery();
        let slope = (-24.0_f32 / 324.).hypot(1.);
        let predicted = (-(0.014 * density * 324. * slope)).exp();
        assert!((predicted - prints[197]).abs() < 0.000_01);
        assert!((prints[188] - (-0.014 * density * (507. - 331.) * slope).exp()).abs() < 0.000_01);
        assert_eq!(meter(6) > 0.10, trace);
        assert_eq!(prop(5, 6) > 0., density == 0.062);
    }
    let clear = gallery();
    shift(3, 373., 316.);
    assert!((meter(10) - 1.).abs() < 0.0001 && meter(8) > 0.62);
    assert!((meter(11) - 295.058).abs() < 0.003);
    let y_at_hole = 297.444_46 + 4.0;
    shift(3, 373., 319. + (y_at_hole - 319.) * 42. / 291.);
    // Independent integration of uniform illumination over the photographed
    // ellipse gives 70.90% open at this bearing. Its lit side shifts the spot.
    assert!((meter(10)-0.70895).abs()<0.0005 && (meter(11)-295.925).abs()<0.004);
    assert!((meter(8)-0.53488).abs()<0.0005);
    shift(3, 373., 325.);
    assert_eq!((meter(8), meter(10), meter(11)), (0., 0., -1.));
    assert_eq!(
        &gallery()[..COUNT],
        &clear[..COUNT],
        "the hood should not move soot"
    );
    inspect(5);
    assert_eq!(meter(3), 0.);
}

#[test]
fn the_matching_hood_stays_put_while_a_roomful_of_soot_clears_and_a_narrow_trace_returns() {
    reset(36);
    shift(4, 655., 295.);
    shift(3, 373., 316.);
    shift(2, 687., 365.);
    shift(0, 603., 217.);
    shift(1, 486., 372.);
    frames(300);
    let marked = meter(4);
    let full = [meter(10), meter(8), meter(9), meter(7), prop(4, 4), prop(5, 6)];
    shift(1, 404., 372.);
    frames(720);
    let clear = [meter(9), prop(5, 6)];
    let bare = gallery();
    shift(1, 414., 372.);
    step(1. / 120.);
    assert!(
        (meter(9) - bare[197]).abs() < 0.001,
        "fresh smoke teleported from the tray to the card"
    );
    frames(210);
    assert_eq!(meter(4), marked);
    assert!(
        full[0] > 0.99 && full[1] < 0.62 && full[5] == 0.,
        "full tray [pupil, light, transmission, mean soot, card, book] {full:?}; clear [transmission, book] {clear:?}; narrow [light {}, trace {}, book {}]",
        meter(8), meter(6), prop(5, 6)
    );
    assert!(clear[0] > 0.92 && clear[1] == 0., "clear-air transmission and book: {clear:?}");
    assert!(
        meter(6) > 0.10 && meter(8) > 0.62 && prop(5, 6) == 1.,
        "narrow trace: extinction {}, total light {}, pupil {}, book {}",
        meter(6), meter(8), meter(10), prop(5, 6)
    );
    inspect(5);
    assert_eq!(meter(3), 1.);
}

#[test]
fn an_experiment_can_be_cancelled_or_saved_without_putting_dispersed_soot_back_in_the_shutter() {
    assert!(install(&old([0.07, 0.60, 0.82], 0.74), 0.));
    let before = gallery();
    grab(0);
    drag_to(603., 217.);
    frames(42);
    step(0.002);
    let held = gallery();
    let checkpoint = state();
    let phase = save_phase();
    assert_eq!(checkpoint[0], 0.07);
    assert_ne!(held[8 * 18 + 9], before[8 * 18 + 9]);
    assert_eq!(save(u32::MAX), 0.);
    cancel();
    assert_eq!(&gallery()[..COUNT], &held[..COUNT]);
    assert!((prop(0, 2) - (266. - 49. * 0.07)).abs() < 0.001);
    frames(50);
    let after = gallery();
    assert_eq!(visit(37), 1);
    let other = prop(0, 0);
    assert_eq!(gallery(), after);
    assert_eq!(prop(0, 0), other);
    assert!(install(&checkpoint, phase));
    assert_eq!(&gallery()[..COUNT], &held[..COUNT]);
    frames(50);
    assert_eq!(gallery(), after);
    let mut torn = checkpoint;
    torn[7 + 42] = 1.9;
    assert!(!install(&torn, phase));
    assert_eq!(gallery(), after);
}

#[test]
fn an_earned_seven_field_proof_survives_a_narrower_burn_and_a_long_return() {
    let mut antique = old([1., 0., 0.], 0.054);
    antique[3] = (-18.0_f32 / 324.).atan();
    antique[6] = 1.;
    assert!(install(&antique, 0.));
    assert!(meter(3) == 1. && meter(8) < 0.62);
    frames(330);
    let cleared = state();
    let before = gallery();
    reset(0);
    assert!(install(&cleared, 0.));
    assert_eq!(gallery(), before);
    assert_eq!(meter(3), 1.);
    antique[5] = 0.;
    assert!(!install(&antique, 0.));
    assert_eq!(
        meter(3),
        1.,
        "a bad historical proof cannot replace the retained one"
    );
}

#[test]
fn the_field_and_card_delivery_do_not_depend_on_the_projection_rate() {
    let opening = old([0.78, 0.27, 0.44], 0.12);
    let passage = |hz: u32| {
        assert!(install(&opening, 0.));
        for _ in 0..2 * hz {
            step(1. / hz as f32);
        }
        gallery()
    };
    assert_eq!(passage(30), passage(60));
}
