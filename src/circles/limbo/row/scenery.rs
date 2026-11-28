use super::{ARMS, PIN_X, ROLL, Row, STOOL};
use crate::core::props::{Kind, Point, Prop};

impl Row {
    pub(super) fn item(&self, id: u32) -> Option<Prop> {
        let edit = !self.read;
        let item = match id {
            0 => Prop::staged(Kind::Bench, Point::new(self.bench(), 373.0), self.jam, edit),
            1 => Prop::staged(
                Kind::Pin,
                Point::new(PIN_X, 397.0 - self.rise()),
                self.marked || self.found(),
                edit && self.found(),
            ),
            2 => {
                let at = self
                    .arm
                    .checked_sub(1)
                    .map_or(STOOL, |i| ARMS[usize::from(i)]);
                return Some(
                    self.grip
                        .show(id, Prop::staged(Kind::Ballast, at, self.arm > 0, edit)),
                );
            }
            3 => {
                let mut pivot = Prop::new(Kind::Fulcrum, Point::new(608.0, 370.0));
                pivot.angle = (self.bridge.position - 0.5) * 0.64;
                pivot
            }
            4 => {
                let x = if self.tied { PIN_X } else { 470.0 };
                let float = Prop::staged(
                    Kind::CorkFloat,
                    Point::new(x, self.float.y - 35.0),
                    self.tied,
                    edit,
                );
                return Some(self.grip.show(id, float));
            }
            5 => Prop::staged(
                Kind::FeedValve,
                Point::new(363.0, 408.0 - self.head() * 58.0),
                self.head() > 0.25,
                edit,
            ),
            6 => Prop::staged(Kind::Signatures, ROLL, self.ready(), edit && self.ready()),
            7..=8 => Prop::new(Kind::BeamSocket, ARMS[id as usize - 7]),
            _ => return None,
        };
        Some(self.grip.constrained(id, item))
    }
}
