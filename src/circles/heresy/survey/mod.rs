//! Mara's folding sight-rule retains two bearings from distinct surviving
//! stations. Their intersection locates the hand in a section of the house.
mod fittings;
use super::folio::xy;
use crate::core::props::Point;
pub(super) use fittings::{Sight, board};
use std::cell::Cell;

const EMPTY: f32 = -1.;
const BASELINE: f32 = 120.;
const CUFF: Point = xy(70., 55.);
const LOW: f32 = 0.18;
const HIGH: f32 = 1.60;

#[derive(Clone, Copy)]
struct Fan {
    slopes: [f32; 2],
    keeper: u8,
}
impl Fan {
    const BLANK: Self = Self {
        slopes: [EMPTY; 2],
        keeper: 0,
    };
    fn crossing(self) -> Option<Point> {
        let [left, right] = self.slopes;
        if left == EMPTY || right == EMPTY {
            return None;
        }
        let x = BASELINE * right / (left + right);
        Some(xy(x, left * x))
    }
    fn fits(self) -> bool {
        self.crossing()
            .is_some_and(|point| point.distance(CUFF) < 5.2)
    }
    fn sight(&mut self, station: usize, slope: f32) {
        if self.keeper == 0 {
            self.slopes[station] = slope.clamp(LOW, HIGH);
        }
    }
}
thread_local! {static FAN: Cell<Fan> = const {Cell::new(Fan::BLANK)};}

#[unsafe(no_mangle)]
pub extern "C" fn sight_fan(field: u32) -> f32 {
    let fan = FAN.get();
    match field {
        0 | 1 => fan.slopes[field as usize],
        2 => f32::from(fan.keeper),
        3 => fan.crossing().map_or(EMPTY, |p| p.x),
        4 => fan.crossing().map_or(EMPTY, |p| p.y),
        5 => f32::from(fan.fits()),
        _ => 0.,
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn sight_restore(left: f32, right: f32, keeper: f32) -> u32 {
    let Some(keeper) = crate::core::checkpoint::slot(keeper, 3) else {
        return 0;
    };
    let fan = Fan {
        slopes: [left, right],
        keeper,
    };
    if !fan
        .slopes
        .iter()
        .all(|s| *s == EMPTY || (LOW..=HIGH).contains(s))
    {
        return 0;
    }
    if keeper != 0 && !fan.fits() {
        return 0;
    }
    FAN.set(fan);
    1
}

pub(super) fn entrust(keeper: u8, point: Point) {
    let mut fan = FAN.get();
    if fan.fits() && fan.keeper == 0 && point.distance(fittings::PIN) < 17. {
        fan.keeper = keeper;
        FAN.set(fan);
    }
}
