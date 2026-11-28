//! The same curtain, viewed and worked from its lower sill.
mod ash;
mod branches;
mod channel;
mod door;
pub(crate) use door::ends;
mod hardware;
mod rehearsal;
pub mod side;
mod sill;
pub(crate) mod terrain;
mod traverse;

use crate::{core::machine::scene, core::station::Scene};

pub(crate) const SCENES: [Scene; 7] = [
    scene::<channel::Channel, 6>(),
    scene::<branches::Branches, 5>(),
    scene::<ash::Ash, 7>(),
    scene::<rehearsal::Rehearsal, 6>(),
    scene::<sill::SillWork, 9>(),
    scene::<traverse::Traverse, 7>(),
    scene::<door::Door, 9>(),
];
