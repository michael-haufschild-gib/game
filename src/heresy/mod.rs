//! An archive of physical witnesses: image parity, sightlines, shadows,
//! a refracting jar and two records cut by the same working bell.
mod bell;
mod burial;
pub(crate) mod chapel;
mod clerk;
mod folio;
mod hand;
mod scriptures;
pub(crate) mod survey;
mod water;

use crate::machine::scene;
use crate::station::Scene;

pub(crate) const SCENES: [Scene; 7] = [
    scene::<burial::Burial, 7>(),
    scene::<chapel::Chapel, {chapel::FIELDS}>(),
    scene::<scriptures::Scriptures, 5>(),
    scene::<clerk::Clerk, 4>(),
    scene::<water::Water, 8>(),
    scene::<hand::Hand, 4>(),
    scene::<bell::Model, 10>(),
];
