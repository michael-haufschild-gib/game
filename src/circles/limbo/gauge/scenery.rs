use super::{EXIT, Gauge, LOWER, UPPER, level};
use crate::core::props::{Kind, Point, Prop};

impl Gauge {
    pub(super) fn item(&self, id: u32) -> Option<Prop> {
        let usable = !self.crossed;
        let item = match id {
            0 => {
                return Some(
                    self.grip
                        .show(0, Prop::staged(Kind::Hook, self.cord.end, false, usable)),
                );
            }
            1 => Prop::staged(
                Kind::Diverter,
                Point::new(303.0 + 76.0 * self.diverted(), 278.0),
                self.diverted() > 0.65,
                usable,
            ),
            2 => Prop::staged(
                Kind::Equalizer,
                Point::new(539.0, 413.0 - 63.0 * self.opening()),
                self.opening() > 0.25,
                usable,
            ),
            3 => Prop::staged(
                Kind::Shelf,
                Point::new(642.0, self.shelf()),
                self.docked(),
                usable,
            ),
            4 => Prop::new(Kind::Boot, Point::new(488.0, level(self.a) - 8.0)),
            5 => Prop::staged(
                Kind::Gauge,
                Point::new(439.0, level(self.reading)),
                self.clear,
                false,
            ),
            6 => {
                let mut landing =
                    Prop::staged(Kind::Exit, EXIT, self.docked(), usable && self.docked());
                landing.angle = self.plank.angle;
                landing
            }
            7 => Prop::new(Kind::UpperIntake, UPPER),
            8 => Prop::staged(Kind::LowerIntake, LOWER, self.clear, false),
            _ => return None,
        };
        Some(self.grip.constrained(id, item))
    }
}
