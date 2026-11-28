use ninth_bell::physics::traverse::{ride, walkway};
use ninth_bell::{drag_to, grab, meter, prop, release, reset, step};

fn fit(id: i32, x: f32, y: f32) {
    grab(id);
    drag_to(x, y);
    release();
}
fn ticks(n: usize) {
    for _ in 0..n {
        step(1.0 / 120.0);
    }
}

#[test]
fn a_floating_shelf_admits_the_hinged_board_only_after_its_toe_lands_and_unseats_it_if_lowered() {
    reset(4);
    fit(0, 439., 402.);
    assert!(
        (prop(0, 1) - 439.).abs() < 1.,
        "the released hook begins its return in the intake"
    );
    ticks(30);
    assert!(
        (274.0..438.0).contains(&prop(0, 1)),
        "its cord retrieves the weed in sight"
    );
    fit(2, 539., 350.);
    fit(1, 379., 278.);
    ticks(720);
    let surface = meter(4);
    fit(3, 642., surface);
    let old = prop(6, 3);
    assert_eq!(ride(4, 0), 0.);
    ticks(22);
    assert!(prop(6, 3) > old + 0.05);
    ticks(140);
    assert_eq!(walkway(4, 0, 0), 6.);
    let tip = (walkway(4, 2, 1), walkway(4, 2, 2));
    assert!((606.0..=673.0).contains(&tip.0) && (tip.1 - (surface - 6.)).abs() < 1.);
    assert!((ride(4, 1) - 4. * 960. - walkway(4, 3, 1)).abs() < 0.1);
    fit(3, 642., 411.);
    assert_eq!(ride(4, 0), 0.);
    ticks(80);
    assert!(prop(6, 3) < old + 0.2);
}
