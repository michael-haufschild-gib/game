use super::{CUFF, FAN, HIGH, LOW};
use crate::circles::heresy::folio::{M, item, xy};
use crate::core::props::{Point, Prop};

#[derive(Clone, Copy)]
pub(in crate::circles::heresy) enum Sight {
    Gallery,
    Desk,
}

impl Sight {
    fn geometry(self) -> (Point, f32) {
        match self {
            Self::Gallery => (xy(182., 379.), 1.),
            Self::Desk => (xy(299., 379.), -1.),
        }
    }
    fn index(self) -> usize {
        match self {
            Self::Gallery => 0,
            Self::Desk => 1,
        }
    }
    pub(in crate::circles::heresy) fn slope(self, at: Point) -> f32 {
        let (pivot, facing) = self.geometry();
        ((pivot.y - at.y) / ((at.x - pivot.x) * facing).max(1.)).clamp(LOW, HIGH)
    }
    fn tip(self, slope: f32) -> Point {
        let (pivot, facing) = self.geometry();
        let dx = 91. / (1. + slope * slope).sqrt();
        xy(pivot.x + facing * dx, pivot.y - dx * slope)
    }
    pub(in crate::circles::heresy) fn finish(self, at: Point) {
        let mut fan = FAN.get();
        fan.sight(self.index(), self.slope(at));
        FAN.set(fan);
    }
    pub(in crate::circles::heresy) fn part(
        self,
        id: u32,
        preview: Option<f32>,
        error: f32,
        clear: bool,
    ) -> Option<Prop> {
        let fan = FAN.get();
        let [target, painted] = match self {
            Self::Gallery => [55. / 70., 1.37],
            Self::Desk => [55. / 50., 0.52],
        };
        let saved = fan.slopes[self.index()];
        let slope = preview.unwrap_or(if saved < 0. { 0.33 } else { saved });
        Some(match id {
            0 => item(
                M::SightRule,
                self.tip(slope),
                saved >= 0.,
                clear && fan.keeper == 0,
            ),
            1 => item(
                M::SightNotch,
                self.tip((target + error).clamp(LOW, HIGH)),
                clear,
                false,
            ),
            2 => item(M::PaintedNotch, self.tip(painted), false, false),
            3 => item(M::BrassPivot, self.geometry().0, false, false),
            _ => return None,
        })
    }
}

pub(in crate::circles::heresy) fn board(id: u32, read: bool) -> Option<Prop> {
    let fan = FAN.get();
    let open = read && fan.keeper == 0;
    Some(match id {
        0 => item(M::CuffPin, PIN, fan.fits(), false),
        1 => item(
            M::ClerkSeal,
            if fan.keeper == 1 { PIN } else { xy(202., 390.) },
            fan.keeper == 1,
            open,
        ),
        2 => item(
            M::MaraTape,
            if fan.keeper == 2 { PIN } else { xy(258., 395.) },
            fan.keeper == 2,
            open,
        ),
        _ => return None,
    })
}

pub(super) const PIN: Point = xy(158. + CUFF.x, 379. - CUFF.y);
