use super::course::Course;
use crate::core::props::{Handle, Point, Prop};

pub(super) const PUBLIC: Point = Point::new(744., 333.);
pub(super) const SERVE: Point = Point::new(815., 359.);
pub(super) const WASH: Point = Point::new(919., 443.);
pub(super) const CLEAN: Point = Point::new(937., 462.);
pub(super) const SMALL: Point = Point::new(43., 458.);
pub(super) const BROAD: Point = Point::new(86., 458.);
pub(super) const RETURN: Point = Point::new(128., 444.);
pub(super) const DINER: Point = Point::new(202., 449.);
const UPPER: [u16; 7] = [1800, 1801, 1802, 1803, 1804, 1805, 1806];
const LOWER: [u16; 11] = [
    1807, 1808, 1809, 1810, 1811, 1812, 1813, 1814, 1815, 1816, 1817,
];
pub(super) fn cast(scene: usize) -> &'static [u16] {
    match scene {
        19 => &UPPER,
        20 => &LOWER,
        _ => &[],
    }
}
fn mix(a: f32, b: f32, t: f32) -> f32 {
    a + (b - a) * t
}
fn between(a: Point, b: Point, t: f32) -> Point {
    Point::new(mix(a.x, b.x, t), mix(a.y, b.y, t))
}
fn travelling(c: Course) -> Point {
    let mouth = Point::new(829., 366.);
    let bend = Point::new(919., 429.);
    let end = Point::new(990., 452.);
    if c.path < 0.59 {
        between(mouth, bend, c.path / 0.59)
    } else {
        between(bend, end, (c.path - 0.59) / 0.41)
    }
}
fn dish(c: Course) -> Point {
    match c.place {
        0 => Point::new(746., 358.),
        1 => {
            let from = if c.fed { SERVE } else { PUBLIC };
            let mut p = between(from, Point::new(829., 366.), c.bite);
            p.y -= (std::f32::consts::PI * c.bite).sin() * if c.fed { 17. } else { 3. };
            p
        }
        2 | 3 => travelling(c),
        4 => Point::new(960. + SMALL.x, SMALL.y),
        5 => Point::new(960. + BROAD.x, BROAD.y),
        6 => Point::new(851., 403.),
        7 => Point::new(960. + RETURN.x, RETURN.y),
        8 => between(
            Point::new(746., 358.),
            Point::new(960. + RETURN.x, RETURN.y),
            c.path,
        ),
        _ => between(Point::new(829., 366.), Point::new(851., 403.), c.path),
    }
}
fn point(k: u16, c: Course, scene: usize) -> Point {
    match k {
        1800 | 1807 => {
            let p = dish(c);
            Point::new(p.x - if scene == 20 { 960. } else { 0. }, p.y)
        }
        1801 => {
            let x = 699. + 86. * c.shoe;
            Point::new(x, 360. + (x - 742.) * 0.54 * c.tilt)
        }
        1802 => PUBLIC,
        1803 => SERVE,
        1804 => {
            if c.cups {
                CLEAN
            } else {
                WASH
            }
        }
        1805 => WASH,
        1806 => CLEAN,
        1808 => SMALL,
        1809 => BROAD,
        1810 => Point::new(31. + 80. * c.twist, 479.),
        1811 => Point::new(104., 438.),
        1812 => Point::new(160., 466. - 38. * c.rack),
        1813 => Point::new(133. + 66. * c.screen, 480.),
        1814 => RETURN,
        1815 if c.ending == 0 => Point::new(174., 459.),
        1815 => between(DINER, Point::new(208., 436.), c.dinner),
        1816 => DINER,
        _ => Point::new(120., 470.),
    }
}
fn hand(k: u16, c: Course) -> Option<Handle> {
    if c.ending != 0 {
        return None;
    }
    if c.proof {
        return match k {
            1804 | 1815 => Some(Handle::Loose),
            1812 | 1813 => Some(Handle::Rail),
            _ => None,
        };
    }
    match k {
        1800 if matches!(c.place, 0 | 6) => Some(Handle::Loose),
        1807 if matches!(c.place, 3..=5 | 7) => Some(Handle::Loose),
        1804 => Some(Handle::Loose),
        1801 | 1810 => Some(Handle::Rail),
        1811 if matches!(c.place, 4 | 5) => Some(Handle::Touch),
        1817 if c.place == 7 => Some(Handle::Touch),
        _ => None,
    }
}
pub(super) fn fitting(k: u16, c: Course, scene: usize) -> Prop {
    let pt = point(k, c, scene);
    let handle = hand(k, c);
    let mut p = Prop::material(k, pt, false, handle.is_some());
    p.handle = handle;
    p.visible = (0. ..960.).contains(&pt.x);
    p.angle = match k {
        1801 => c.tilt,
        1810 => c.twist,
        1812 => c.rack,
        1813 => c.screen,
        _ => 0.,
    };
    p
}
