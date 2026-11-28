use super::cut::Cut;
use crate::core::props::{Handle, Point, Prop};

pub(super) const HEAD: u16 = 1100;
pub(super) const FORK: u16 = 1101;
pub(super) const CANE: u16 = 1102;
pub(super) const DOG: u16 = 1103;
pub(super) const HITCH: u16 = 1104;
const GLASS: u16 = 1105;
const WINDOW: u16 = 1106;
const HORN: u16 = 1107;
pub(super) const CAST: Point = Point::new(258.0, 344.0);

pub(super) fn pieces(scene: usize) -> &'static [u16] {
    match scene {
        42 => &[HEAD, GLASS],
        43 => &[FORK, GLASS],
        44 => &[CANE, GLASS],
        45 => &[DOG, GLASS],
        46 => &[HITCH, GLASS, HORN],
        49 => &[WINDOW],
        _ => &[],
    }
}

fn at(scene: usize, kind: u16, cut: Cut) -> Point {
    match kind {
        HEAD => Point::new(93.0, 400.0 - 54.0 * cut.water.head as f32),
        FORK => Point::new(665.0 + 82.0 * cut.water.divide as f32, 376.0),
        CANE => Point::new(204.0, 370.0),
        DOG => Point::new(757.0, 372.0),
        HITCH => Point::new(225.0, 359.0),
        HORN => CAST,
        WINDOW => Point::new(200.0, 359.0),
        _ => Point::new(
            match scene {
                42 => 131.0,
                43 => 770.0,
                44 => 130.0,
                45 => 805.0,
                _ => 153.0,
            },
            350.0,
        ),
    }
}

pub(super) fn prop(scene: usize, kind: u16, cut: Cut) -> Prop {
    let set = match kind {
        CANE => cut.hands & 1 != 0,
        DOG => cut.hands & 2 != 0,
        HITCH | WINDOW => cut.passenger != 0,
        _ => false,
    };
    let rail = kind == HEAD || kind == FORK;
    let active = !rail || cut.passenger == 0;
    let mut p = Prop::material(kind, at(scene, kind, cut), set, active);
    p.handle = Some(match kind {
        HEAD | FORK => Handle::Rail,
        HITCH if !set => Handle::Loose,
        _ => Handle::Touch,
    });
    p
}

pub(super) fn setting(kind: u16, point: Point) -> f64 {
    let unit = if kind == HEAD {
        (400.0 - point.y) / 54.0
    } else {
        (point.x - 665.0) / 82.0
    };
    f64::from(unit.clamp(0.0, 1.0))
}
