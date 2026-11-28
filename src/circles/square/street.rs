//! Ada, Mara and the readers own the human actions in the square. This
//! streetscape carries no additional machine or second printed-sheet claim.
use crate::core::machine::{Handle, Work};
use crate::core::props::Prop;

#[derive(Clone, Default)]
pub(super) struct Square;
impl Work<1> for Square {
    const COUNT: u32 = 0;
    fn item(&self, _id: u32) -> Option<Prop> {
        None
    }
    fn handle(&self, _id: u32) -> Handle {
        Handle::Touch
    }
    fn touch(&mut self, _id: u32) {}
    fn meter(&self, _field: u32) -> f32 {
        0.
    }
    fn save(&self) -> [f32; 1] {
        [0.]
    }
    fn read([v]: [f32; 1]) -> Option<Self> {
        (v == 0.).then_some(Self)
    }
}
