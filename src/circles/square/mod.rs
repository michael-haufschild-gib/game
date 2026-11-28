//! The square, the last room. Its street carries no machine of its own; the
//! counterweighted morning drum attaches to it as a side stage.
pub mod side;
mod street;

use crate::core::machine::scene;
use crate::core::station::Scene;

pub(crate) const SCENES: [Scene; 1] = [scene::<street::Square, 1>()];
