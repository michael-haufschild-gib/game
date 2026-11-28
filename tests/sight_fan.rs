use ninth_bell::{
    cancel, drag_to, grab, inspect, load_begin, load_commit, load_value, meter, prop, release,
    reset, sight_fan, sight_restore, visit,
};

fn move_to(id: u32, x: f32, y: f32) {
    grab(id as i32);
    assert_eq!(prop(id, 4), 1.);
    drag_to(x, y);
    release();
}
fn dock(id: u32, target: u32) {
    move_to(id, prop(target, 1), prop(target, 2));
}
fn rehang(scene: u32, values: &[f32]) {
    assert_eq!(load_begin(scene), 1);
    for (i, v) in values.iter().enumerate() {
        assert_eq!(load_value(i as u32, *v), 1);
    }
    assert_eq!(load_commit(), 1);
    assert_eq!(meter(3), 1.);
}

fn gallery() {
    reset(38);
    move_to(1, 503., 365.);
    move_to(0, 339., 365.);
    move_to(2, 531., 395.);
    inspect(3);
    assert_eq!(meter(3), 1.);
}
fn desk() {
    reset(40);
    dock(1, 4);
    move_to(0, 473. + 43. * 0.63_f32.sin(), 336. - 43. * 0.63_f32.cos());
    move_to(2, 567., 391.);
    inspect(3);
    assert_eq!(meter(3), 1.);
}
fn model() {
    rehang(41, &[1., 1., 2., 352., 0., 1., 0., 1., 1., 1.]);
}

#[test]
fn one_ray_fits_more_than_one_gallery_and_a_wrong_second_sight_can_be_corrected_at_the_desk() {
    gallery();
    dock(10, 11);
    assert_eq!(sight_fan(3), -1.);
    desk();
    dock(8, 10);
    assert!((sight_fan(3) - 48.).abs() < 1. && (sight_fan(4) - 38.).abs() < 1.);
    model();
    dock(15, 14);
    assert_eq!(sight_fan(2), 0.);
    let recorded = [sight_fan(0), sight_fan(1)];
    assert_eq!(sight_restore(-1., -1., 0.), 1);
    assert_eq!(sight_restore(recorded[0], recorded[1], 0.), 1);
    visit(40);
    grab(8);
    drag_to(prop(9, 1), prop(9, 2));
    cancel();
    assert_eq!(sight_fan(1), recorded[1]);
    dock(8, 9);
    assert!((sight_fan(3) - 70.).abs() < 2. && (sight_fan(4) - 55.).abs() < 2.);
    visit(41);
    move_to(15, prop(14, 1) + 45., prop(14, 2));
    assert_eq!(sight_fan(2), 0.);
    dock(15, 14);
    assert_eq!(sight_fan(2), 1.);
    visit(38);
    assert_eq!(prop(10, 6), 0.);
    visit(41);
    assert_eq!(prop(16, 6), 0.);
}

#[test]
fn a_painted_glove_points_above_the_bell_loft_and_maras_personal_tape_can_claim_a_corrected_reading()
 {
    gallery();
    dock(10, 12);
    desk();
    dock(8, 9);
    assert!(sight_fan(4) > 69.);
    model();
    dock(16, 14);
    assert_eq!(sight_fan(2), 0.);
    assert_eq!(sight_restore(sight_fan(0), sight_fan(1), 2.), 0);
    visit(38);
    dock(10, 11);
    visit(41);
    dock(16, 14);
    assert_eq!(sight_fan(2), 2.);
    assert_eq!(prop(16, 1), prop(14, 1));
    assert_eq!(sight_restore(f32::NAN, sight_fan(1), 1.), 0);
    assert_eq!(sight_fan(2), 2.);
}
