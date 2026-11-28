//! The frozen dock turns the theatre's machinery into a public press.
mod crack;
mod forme;
mod frame;
mod frost;
mod ice;
mod keeper;
mod lift;
mod press;
pub mod side;
mod spoon;
pub(crate) mod terrain;

use crate::core::machine::scene;
use crate::core::station::Scene;

pub(crate) const SCENES: [Scene; 7] = [
    scene::<frost::Frost, 16>(),
    scene::<spoon::Spoon, 8>(),
    scene::<crack::Crack, 7>(),
    scene::<frame::Frame, 10>(),
    scene::<forme::Forme, 9>(),
    scene::<keeper::Keeper, 10>(),
    scene::<press::Press, 14>(),
];

pub(crate) fn spent_keeper() -> [f32; 10] {
    keeper::Keeper::after_passage()
}
