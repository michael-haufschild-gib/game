#[path = "scullery/actions.rs"]
mod actions;
use actions::*;
use ninth_bell::circles::gluttony::side::scullery::{
    scullery_get as field, scullery_load_begin, scullery_load_end, scullery_load_value,
    scullery_saved,
};
use ninth_bell::{cancel, drag_to, prop};

#[test]
fn a_real_meal_can_be_lost_to_the_rinse_or_arrested_at_the_cup_hamper() {
    opened();
    dock(1800, 1803);
    frames(120);
    assert_eq!(
        field(3),
        1.,
        "the unbalanced rack leaves the dish above the trough"
    );
    slide(1801, 785., 374.);
    frames(240);
    assert_eq!(
        (field(3), field(4)),
        (6., 0.),
        "overweight rack tips into rinse"
    );
    level();
    dock(1800, 1803);
    frames(500);
    assert_eq!(field(3), 2.);
    assert!((field(6) - 0.59).abs() < 0.001);
    assert_eq!(prop(id(1800), 1), 919.);
    let waiting = save();
    drained();
    frames(25);
    let moving = save();
    assert!(moving[6] > waiting[6] && moving[7] > 0.);
    frames(140);
    let arrived = save();
    assert_eq!(restore(moving, 20), 1);
    frames(140);
    assert_eq!(
        save(),
        arrived,
        "the same physical course resumes from its moving checkpoint"
    );
    room(20);
    assert_eq!(prop(id(1807), 5), 1.);
}
#[test]
fn the_right_foot_on_a_clean_bowl_and_a_food_ring_on_the_wrong_foot_are_both_inconclusive() {
    opened();
    deliver(1802);
    dock(1807, 1809);
    slide(1810, 86., 479.);
    press(1811);
    assert_eq!((field(16), field(9)), (1., 0.));
    dock(1807, 1814);
    press(1817);
    frames(240);
    room(19);
    assert_eq!(prop(id(1800), 1), 746.);
    dock(1800, 1803);
    frames(600);
    room(20);
    dock(1807, 1808);
    press(1811);
    assert_eq!((field(4), field(9)), (1., 0.));
    dock(1807, 1809);
    slide(1810, 38., 479.);
    press(1811);
    assert_eq!(field(9), 0.);
    slide(1810, 86., 479.);
    press(1811);
    assert_eq!(field(9), 1.);
}
#[test]
fn the_washer_protects_the_medicine_cups_and_the_occupied_rail_holds_the_screen() {
    rubbed();
    room(19);
    dock(1804, 1805);
    room(20);
    slide(1813, 199., 480.);
    assert!(field(11) < 0.35);
    dock(1815, 1816);
    assert_eq!((field(12), field(13)), (0., 0.));
    room(19);
    drained();
    room(20);
    slide(1813, 199., 480.);
    assert!(field(11) > 0.82);
}
#[test]
fn both_public_views_need_a_second_real_helping_and_keep_their_fitted_route_after_reopening() {
    for route in [1_u8, 2] {
        rubbed();
        if route == 1 {
            slide(1812, 160., 428.);
        } else {
            slide(1813, 199., 480.);
        }
        assert_eq!(field(15), f32::from(route));
        frames(240);
        assert_eq!(field(12), 0., "an open view alone cannot establish a meal");
        dock(1815, 1816);
        frames(40);
        let dining = save();
        assert_eq!(dining[12], f32::from(route));
        assert!(dining[13] > 0. && dining[13] < 1.);
        assert_eq!(restore(dining, 20), 1);
        frames(180);
        assert_eq!(field(13), 1.);
        assert_eq!(prop(id(1815), 6), 0.);
        room(19);
        assert_eq!(prop(id(1804), 1), 937.);
        room(20);
        assert_eq!(field(15), f32::from(route));
    }
}
#[test]
fn cancellations_and_corrupt_or_early_checkpoints_cannot_forge_a_dining_witness() {
    opened();
    pick(1801);
    drag_to(770., 374.);
    frames(45);
    assert!(field(0) > 0.7);
    assert!(scullery_saved(0) < 0.2);
    cancel();
    assert_eq!(field(0), scullery_saved(0));
    rubbed();
    let witnessed = save();
    assert_eq!(restore(witnessed, 19), 0);
    let mut clean = witnessed;
    clean[4] = 0.;
    assert_eq!(restore(clean, 20), 0);
    let mut forged = witnessed;
    forged[12] = 1.;
    assert_eq!(restore(forged, 20), 0);
    scullery_load_begin();
    scullery_load_value(0, 0.);
    assert_eq!(scullery_load_value(0, 1.), 0);
    assert_eq!(scullery_load_end(20), 0);
    assert_eq!(save(), witnessed);
}
