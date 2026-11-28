//! Contact, registration, pressure, capillarity and the public record.
mod debt;
mod folds;
mod forger;
mod ink;
mod own_hand;
mod repair;
pub mod side;
mod stock;
pub(crate) mod terrain;
mod window;
pub use ink::ink_sight;
pub(crate) use ink::migrate as migrate_ink;

use crate::{core::machine::scene, core::station::Scene};
pub(crate) const SCENES: [Scene; 7] = [
    scene::<window::Window, 4>(),
    scene::<repair::Repair, 7>(),
    scene::<ink::Ink, 16>(),
    scene::<folds::Folds, 7>(),
    scene::<forger::Forger, 5>(),
    scene::<debt::Debt, 9>(),
    scene::<own_hand::OwnHand, 8>(),
];
