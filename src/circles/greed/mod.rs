//! The countinghouse records prices twice, once for each side of the stage.
mod balance;
pub(crate) use balance::migrate_balance;
pub(crate) mod bridge;
mod casting;
mod drum;
mod gouges;
mod lever;
mod metal;
mod roller;
pub mod side;
mod sorter;
pub(crate) mod terrain;

use crate::core::machine::scene;
use crate::core::station::Scene;

pub(crate) const SCENES: [Scene; 7] = [
    scene::<balance::Balance, 12>(),
    scene::<casting::Casting, 8>(),
    scene::<lever::Lever, 5>(),
    scene::<drum::Drum, 5>(),
    scene::<sorter::Sorter, 7>(),
    scene::<gouges::Gouges, 6>(),
    scene::<bridge::Bridge, 12>(),
];
