use super::fixtures::{Part, at, flood_x, point};
use super::lading::from_x;
use super::shift::Shift;
use crate::core::props::Point;
use Part::*;

pub(super) fn aim(p: Part, raw: Point, s: Shift) -> Point {
    let home = point(p, s);
    match p {
        Milk => at(raw.x.clamp(66., 134.), 348.),
        Linen => at(139., raw.y.clamp(309., 369.)),
        Roller => at(raw.x.clamp(158., 245.), 357.),
        Fire => at(raw.x.clamp(102., 167.), 392.),
        Lip => at(raw.x.clamp(83., 227.), 299.),
        Eye => at(raw.x.clamp(106., 209.), 306.),
        Shaft | FloodShaft => at(raw.x.clamp(78., 326.), home.y),
        _ => at(raw.x.clamp(43., 915.), raw.y.clamp(145., 470.)),
    }
}
pub(super) fn update(s: &mut Shift, p: Part, a: Point) -> u8 {
    match p {
        Milk | Linen => wet(s, p, a),
        Fire => {
            s.heat = (a.x - 102.) / 65.;
            5
        }
        Batch => {
            if a.distance(point(Pot, *s)) < 22. {
                s.kettle = true;
                36
            } else {
                37
            }
        }
        Skimmer => dip(s, a),
        Lip => {
            s.load.share = (a.x - 83.) / 144.;
            16
        }
        Lid => {
            s.load.lid = a.distance(point(Copper, *s)) < 23.;
            16
        }
        Beam => hitch(s, a),
        Eye => {
            s.load.eye = (a.x - 106.) / 103.;
            16
        }
        Shaft => s.load.pull(from_x(a.x - 25.)),
        FloodShaft => flood(s, a),
        Strap => {
            s.buckled = a.distance(point(BootLoop, *s)) <= 16.;
            if s.buckled { 32 } else { 31 }
        }
        _ => 0,
    }
}
fn wet(s: &mut Shift, p: Part, a: Point) -> u8 {
    let change = if p == Milk {
        (a.x - 66.) / 68. * 0.85
    } else {
        (a.y - 369.) / 60. * 0.68
    };
    if change.abs() < 0.015 {
        return 1;
    }
    s.milk = (s.milk + change).clamp(0., 1.);
    s.board = s.board.remixed();
    s.shape = 0;
    s.cooked = 0.;
    s.spoon = false;
    if s.milk > 0.73 {
        3
    } else if s.milk < 0.46 {
        2
    } else {
        1
    }
}
fn dip(s: &mut Shift, a: Point) -> u8 {
    if a.distance(point(Pot, *s)) < 23. {
        return s.sample();
    }
    if a.distance(point(Ada, *s)) < 19. {
        return s.taste(1);
    }
    if a.distance(point(Carter, *s)) < 19. {
        return s.taste(2);
    }
    10
}
fn hitch(s: &mut Shift, a: Point) -> u8 {
    s.load.rig = if a.distance(point(Axle, *s)) < 20. {
        1
    } else if a.distance(point(Slings, *s)) < 20. {
        2
    } else {
        0
    };
    s.load.stalled = false;
    match s.load.rig {
        1 => 23,
        2 => 24,
        _ => 17,
    }
}
fn flood(s: &mut Shift, a: Point) -> u8 {
    if s.served == 2 && !s.buckled {
        return 31;
    }
    s.rescue = ((a.x - 25. - flood_x(0.)) / (flood_x(1.) - flood_x(0.))).clamp(0., 1.);
    match (s.served, s.rescue >= 1.) {
        (1, true) => 33,
        (2, true) => 34,
        _ => 35,
    }
}
pub(super) fn inspect(s: &mut Shift, p: Part) -> u8 {
    match p {
        Serving if s.load.travel >= 0.99 && !s.load.stalled => {
            s.served = s.load.rig;
            25 + s.served
        }
        Ada if s.tasted & 1 != 0 => 28,
        Carter if s.tasted & 2 != 0 => 29,
        Pot => {
            if s.cooked >= 0.8 {
                9
            } else {
                7
            }
        }
        Shelter if s.rescue >= 1. => 32 + s.served,
        Strap => 31,
        _ => 0,
    }
}
