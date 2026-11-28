//! Seven kitchens share rainwater, flour dust, paper and the kitchen ledger.
mod breadline;
mod kitchen;
mod ladle;
mod mouths;
mod portion;
mod supper;
mod table;
mod window;
use crate::station::Scene;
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
