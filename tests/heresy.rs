use ninth_bell::{
    drag_to, grab, inspect, load_begin, load_commit, load_value, meter, pick, prop, release, reset,
    save, save_len, step,
};

fn move_part(id: u32, x: f32, y: f32) {
    let selected = pick(prop(id, 1), prop(id, 2), 9.);
    assert_eq!(selected, id as i32, "inaccessible physical handle {id}");
    grab(selected);
    assert_eq!(prop(id, 4), 1.);
    drag_to(x, y);
    release();
}
fn dock(id: u32, target: u32) {
    move_part(id, prop(target, 1), prop(target, 2));
}
fn frames(count: usize) {
    for _ in 0..count {
        step(1. / 60.);
    }
}
fn remember(scene: u32) {
    let before: Vec<_> = (0..save_len()).map(|i| save(i)).collect();
    reset(0);
    assert_eq!(load_begin(scene), 1);
    for (i, value) in before.iter().enumerate() {
        assert_eq!(load_value(i as u32, *value), 1);
    }
    assert_eq!(load_commit(), 1);
    for (i, field) in before.iter().enumerate() {
        assert_eq!(save(i as u32), *field);
    }
}

#[test]
fn the_felt_shoe_holds_the_raised_lid_but_only_the_raking_shadow_exposes_its_scrape() {
    reset(35);
    dock(4, 7);
    assert_eq!(prop(4, 4), 0.);
    dock(2, 6);
    move_part(0, 321., 255.);
    assert!(meter(5) < 0.5);
    move_part(1, 290., 313.);
    assert!(meter(5) > 0.8);
    move_part(3, 695., 369.);
    frames(85);
    dock(4, 7);
    move_part(3, 695., 309.);
    frames(120);
    assert!((meter(2) - 0.5).abs() < 0.01);
    remember(35);
    move_part(0, 286., 255.);
    inspect(5);
    assert_eq!(meter(3), 0.);
    move_part(0, 321., 255.);
    inspect(5);
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_cross_draft_bends_the_smoke_but_never_the_ray_and_the_exhaust_can_recover_the_buried_page() {
    reset(36);
    dock(4, 6);
    move_part(3, 373., 316.);
    let light = meter(4);
    let smoke = meter(5);
    move_part(2, 687., 365.);
    assert_eq!(meter(4), light);
    assert_eq!(meter(5), smoke, "the cloud cannot jump when a door changes its draft");
    frames(24);
    assert!((meter(5) - smoke).abs() > 0.05);
    inspect(5);
    assert_eq!(meter(3), 0.);
    move_part(0, 603., 217.);
    move_part(1, 414., 372.);
    frames(210);
    assert!(meter(6) > 0.10 && meter(8) > 0.62);
    remember(36);
    inspect(5);
    assert_eq!(meter(3), 1.);
}

#[test]
fn two_finite_mirrors_restore_handedness_while_an_oblique_card_stretches_the_line() {
    reset(37);
    dock(2, 5);
    let into = (-94.0_f32).atan2(122.);
    let out = 63.0_f32.atan2(129.);
    let first = into / 2.;
    let second = (into + out) / 2.;
    move_part(1, 540. + 34. * second.cos(), 262. + 34. * second.sin());
    assert_eq!(meter(7), 0.);
    move_part(0, 418. + 34. * first.cos(), 356. + 34. * first.sin());
    assert_eq!(meter(7), 1.);
    assert!((meter(4) - 325.).abs() < 0.1);
    assert!(meter(5) > 1.3);
    inspect(4);
    assert_eq!(meter(3), 0.);
    remember(37);
    move_part(3, 669. + 42. * out.sin(), 325. - 42. * out.cos());
    inspect(4);
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_painted_clerk_stays_fixed_while_moving_the_footlight_changes_two_distinct_shadow_edges() {
    reset(38);
    let painted = [prop(6, 2), prop(7, 2)];
    let before = prop(4, 2);
    move_part(1, 503., 365.);
    move_part(0, 339., 365.);
    assert!((prop(4, 2) - before).abs() > 28.);
    assert_eq!([prop(6, 2), prop(7, 2)], painted);
    assert!((prop(4, 2) - painted[0]).abs() < 0.01 && (prop(5, 2) - painted[1]).abs() < 0.01);
    inspect(3);
    assert_eq!(meter(3), 0.);
    move_part(2, 531., 395.);
    remember(38);
    inspect(3);
    assert_eq!(meter(3), 1.);
}

#[test]
fn the_water_registration_moves_with_head_and_viewing_angle_but_the_dry_platen_stays_true() {
    reset(39);
    move_part(0, 358., 256.);
    for _ in 0..180 {
        frames(1);
        if meter(1) >= 0.66 {
            break;
        }
    }
    move_part(0, 300., 256.);
    assert!((meter(1) - 0.66).abs() < 0.02);
    assert_eq!(meter(7), 0.);
    let old = meter(9);
    move_part(2, 512., 253.);
    frames(2);
    assert!(meter(9) > old + 6.);
    assert_eq!(meter(7), 0.);
    inspect(10);
    assert_eq!(meter(7), 1.);
    let apparent = meter(4);
    move_part(3, 567., 349. + apparent);
    move_part(4, 638., 383. + apparent);
    inspect(5);
    assert_eq!(meter(3), 0.);
    move_part(1, 338., 336.);
    frames(180);
    assert!(meter(4) < 0.1);
    remember(39);
    dock(3, 8);
    dock(4, 9);
    inspect(5);
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_side_by_side_print_needs_both_a_pale_leaf_and_the_glare_off_the_glass() {
    reset(40);
    dock(1, 4);
    assert!(meter(4) > 0.8 && meter(5) < 0.1);
    let angle = 0.63_f32;
    move_part(0, 473. + 43. * angle.sin(), 336. - 43. * angle.cos());
    assert!(meter(5) > 0.85);
    inspect(3);
    assert_eq!(meter(3), 0.);
    move_part(2, 567., 391.);
    assert!((prop(6, 1) - prop(7, 1)).abs() < 4.);
    move_part(1, 324., 398.);
    inspect(3);
    assert_eq!(meter(3), 0.);
    dock(1, 4);
    remember(40);
    inspect(3);
    assert_eq!(meter(3), 1.);
}

#[test]
fn a_short_winding_cannot_reach_the_inspector_and_the_two_recorded_strokes_remain_distinct() {
    reset(41);
    dock(0, 6);
    dock(1, 7);
    dock(2, 9);
    move_part(4, 408., 333.);
    frames(155);
    assert_eq!(prop(12, 4), 2.);
    assert_eq!(prop(13, 4), 0.);
    dock(2, 10);
    move_part(3, 700., 352.);
    move_part(4, 341., 333.);
    frames(135);
    assert!(meter(2) < meter(5));
    inspect(5);
    assert_eq!(meter(3), 0.);
    move_part(4, 408., 333.);
    frames(28);
    remember(41);
    frames(155);
    assert_eq!(prop(13, 4), 2.);
    inspect(5);
    assert_eq!(meter(3), 1.);
}
