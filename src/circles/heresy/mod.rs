//! An archive of physical witnesses: image parity, sightlines, shadows,
//! a refracting jar and two records cut by the same working bell.
mod bell;
mod burial;
pub(crate) mod chapel;
mod clerk;
mod folio;
mod hand;
mod scriptures;
pub mod side;
pub(crate) mod survey;
pub(crate) mod terrain;
mod water;

use crate::core::machine::scene;
use crate::core::station::Scene;

pub(crate) const SCENES: [Scene; 7] = [
    scene::<burial::Burial, 7>(),
    scene::<chapel::Chapel, {chapel::FIELDS}>(),
    scene::<scriptures::Scriptures, 5>(),
    scene::<clerk::Clerk, 4>(),
    scene::<water::Water, 8>(),
    scene::<hand::Hand, 4>(),
    scene::<bell::Model, 10>(),
];
