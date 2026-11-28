//! Seven kitchens share rainwater, flour dust, paper and the kitchen ledger.
mod breadline;
pub mod feast;
mod kitchen;
mod ladle;
mod mouths;
mod portion;
pub mod raincourt;
pub mod side;
mod supper;
mod table;
pub(crate) mod terrain;
mod window;
use crate::core::station::Scene;
use kitchen::scene;
pub(crate) const SCENES: [Scene; 7] = [
    scene::<supper::Supper>(),
    scene::<breadline::Breadline>(),
    scene::<ladle::Ladle>(),
    scene::<window::Window>(),
    scene::<mouths::Mouths>(),
    scene::<table::Table>(),
    scene::<portion::Portion>(),
];
