use super::exhibits::{Exhibit, Piece::*, at};

const GAUGE: &[Exhibit] = &[
    at(Fish, 668., 377.),
    at(Eye, 717., 362.),
    at(Fin, 752., 362.),
];
const KITCHEN: &[Exhibit] = &[
    at(Fish, 0., 0.),
    at(Wrapper, 248., 356.),
    at(Meal, 307., 352.),
    at(Roller, 359., 357.),
];
const BOX: &[Exhibit] = &[
    at(Fish, 0., 0.),
    at(Passenger, 125., 333.),
    at(Freight, 199., 333.),
    at(Counter, 79., 392.),
    at(Persons, 144., 386.),
    at(Hampers, 238., 386.),
];
const MILL: &[Exhibit] = &[
    at(Tongue, 271., 386.),
    at(GreatLatch, 318., 358.),
    at(DyeLatch, 393., 362.),
    at(SignLanding, 353., 395.),
];
const CUTTER: &[Exhibit] = &[
    at(Fish, 0., 0.),
    at(Invoice, 159., 342.),
    at(Office, 249., 342.),
    at(Roller, 85., 351.),
    at(SignReceipt, 290., 376.),
    at(Counter, 94., 397.),
    at(Persons, 161., 391.),
    at(Hampers, 242., 391.),
];
const SQUARE: &[Exhibit] = &[
    at(BinaStrip, 322., 385.),
    at(VeraStrip, 386., 385.),
    at(Ashore, 455., 366.),
    at(Below, 535., 366.),
    at(Lost, 614., 366.),
];

pub(super) fn bench(scene: usize) -> &'static [Exhibit] {
    match scene {
        4 => GAUGE,
        18 => KITCHEN,
        25 => BOX,
        29 => MILL,
        51 => CUTTER,
        63 => SQUARE,
        _ => &[],
    }
}
