//! A crossing through argument, returning the witness to her own testimony.
mod cord;
pub(crate) mod deposition;
mod ferry;
mod gate;
mod jetty;
mod masks;
mod material;
mod mills;
pub mod side;
pub(crate) mod terrain;
mod witness;

use crate::core::machine::scene;
use crate::core::station::Scene;

pub(crate) const SCENES: [Scene; 7] = [
    scene::<ferry::Reach, 7>(),
    scene::<mills::Mills, 8>(),
    scene::<masks::Masks, 8>(),
    scene::<jetty::Jetty, 7>(),
    scene::<gate::Gate, 6>(),
    scene::<cord::Cord, 8>(),
    scene::<witness::Witness, 7>(),
];
