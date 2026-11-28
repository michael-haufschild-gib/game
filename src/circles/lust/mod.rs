//! Upper and lower draughts carry competing versions of the last signal.
mod bellows;
mod cart;
mod cloth;
mod drum;
mod flags;
pub(crate) use flags::migrate_flight;
mod lift;
mod luggage;
mod material;
pub mod side;
pub mod squall;
pub(crate) mod terrain;
mod whisper;

use crate::core::station::Scene;
use crate::core::machine::scene;

pub(crate) const SCENES: [Scene; 7] = [
    scene::<flags::Flags, 7>(),
    scene::<cart::Cart, 6>(),
    scene::<whisper::Whisper, 5>(),
    scene::<cloth::Cloth, 8>(),
    scene::<lift::Lift, 9>(),
    scene::<bellows::Bellows, 8>(),
    scene::<drum::Drum, 7>(),
];
