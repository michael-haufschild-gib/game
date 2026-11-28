use super::*;
use ninth_bell::{count, visit};

/// The square carries no second printed-sheet claim: nothing there can be seen
/// or worked until a side story finishes in it.
fn square_offers_nothing() -> bool {
    (0..count()).all(|id| prop(id, 5) == 0. && prop(id, 6) == 0.)
}

fn load_press() {
    dock(1, 8);
    dock(2, 9);
    shift(0, 629., 375.);
    shift(3, 448., 290.);
}

#[test]
fn an_empty_bed_stays_on_its_catch_and_an_unbraked_return_tears_the_sheet() {
    reset(62);
    inspect(6);
    frames(120);
    assert_eq!(meter(2), 0.);
    load_press();
    assert_eq!(meter(4), 7.);
    inspect(6);
    frames(350);
    assert_eq!(meter(5), 1.);
    inspect(7);
    assert_eq!(meter(3), 0.);
    shift(4, 704., 344.);
    frames(180);
    inspect(6);
    frames(350);
    assert_eq!(meter(5), 1.);
}

#[test]
fn the_gutter_brakes_the_loaded_return_and_the_delivered_roll_survives_the_square_crossing() {
    reset(62);
    load_press();
    shift(4, 704., 344.);
    frames(180);
    dock(5, 11);
    inspect(6);
    frames(45);
    assert!(meter(2) > 0.2);
    reload(62);
    frames(450);
    assert_eq!(meter(5), 3.);
    inspect(7);
    assert_eq!(meter(3), 1.);
    assert_eq!(visit(63), 1);
    assert!(square_offers_nothing());
    assert_eq!(visit(62), 1);
    assert_eq!(meter(3), 1.);
}
