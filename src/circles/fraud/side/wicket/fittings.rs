use super::{
    counter::{INNER, OUTER},
    desk::{LIP, STAMP},
    record::Wicket,
};
use crate::core::props::{Handle, Point, Prop};
use crate::physics::traverse::actor_get;
pub(super) const STEP: u16 = 1400;
pub(super) const BLOTTER: u16 = 1401;
pub(super) const TRAY: u16 = 1402;
pub(super) const LIP_IRON: u16 = 1403;
pub(super) const TALLY: u16 = 1404;
pub(super) const BOARD: u16 = 1405;
pub(super) const DRAWER: u16 = 1406;
pub(super) const SHOE: u16 = 1407;
pub(super) const LATCH: u16 = 1408;
pub(super) const FLOUR: u16 = 1409;
pub(super) const WEIGHT: u16 = 1410;
pub(super) const STREET: u16 = 1411;
pub(super) const SILL: u16 = 1412;
pub(super) const HAUL: u16 = 1413;
pub(super) const STOOL: u16 = 1414;
pub(super) const PALM: u16 = 1415;
pub(super) const GIRL: u16 = 1416;
pub(super) const SHOES: u16 = 1417;
pub(super) const fn cast(scene: usize) -> &'static [u16] {
    match scene {
        50 => &[STEP, BLOTTER, TRAY, LIP_IRON, TALLY, BOARD],
        53 => &[TALLY, DRAWER, SHOE, LATCH, FLOUR],
        55 => &[WEIGHT, STREET, SILL, HAUL, STOOL, PALM, GIRL],
        63 => &[SHOES],
        _ => &[],
    }
}
const fn xy(x: f32, y: f32) -> Point {
    Point::new(x, y)
}
fn token(w: Wicket, scene: usize) -> Point {
    match w.desk.tally {
        2 => xy(
            actor_get(0) - scene as f32 * 960. + 7. * actor_get(5),
            actor_get(1) - 46.,
        ),
        3 => STAMP,
        _ => xy(201., 397.),
    }
}
pub(super) fn at(kind: u16, w: Wicket, scene: usize) -> Point {
    let d = w.desk;
    let c = w.counter;
    match kind {
        STEP => xy(d.step, 404.),
        BLOTTER => xy(134., if d.reaches() { 352. } else { 373. }),
        TRAY => xy(170. + 68. * d.tilt, 379.),
        LIP_IRON => LIP,
        TALLY => token(w, scene),
        BOARD => xy(205., 316.),
        DRAWER => xy(746. + 75. * d.drawer, 392.),
        SHOE => STAMP,
        LATCH => xy(855., 349.),
        FLOUR => xy(775., 331.),
        WEIGHT => [xy(82., 400.), OUTER, INNER][usize::from(c.eye)],
        STREET => OUTER,
        SILL => INNER,
        HAUL => xy(184., 406. - 62. * c.haul),
        STOOL => xy(c.stool, 398.),
        PALM => xy(
            c.clerk + if c.palm && c.eye == 1 { 13. } else { -16. },
            370.,
        ),
        GIRL => {
            if c.palm && c.eye == 2 {
                xy(174., 351.)
            } else {
                xy(148., 358.)
            }
        }
        _ => xy(if c.route == 1 { 154. } else { 235. }, 391.),
    }
}
fn enabled(k: u16, w: Wicket, scene: usize) -> bool {
    let d = w.desk;
    match k {
        STEP => d.paper == 0,
        BLOTTER => d.reaches() && d.paper == 0,
        TRAY => d.paper != 2,
        TALLY => d.tally == 1 && scene == 50 || d.tally == 2 && scene == 53,
        DRAWER => true,
        FLOUR => d.drawer >= 0.78,
        WEIGHT | HAUL | STOOL | PALM | GIRL => d.seal && w.counter.route == 0,
        _ => false,
    }
}
fn shown(k: u16, w: Wicket, scene: usize, pt: Point) -> bool {
    match k {
        BLOTTER => w.desk.paper == 0,
        TALLY if w.desk.tally == 2 => (0. ..960.).contains(&pt.x),
        TALLY => matches!((scene, w.desk.tally), (50, 1) | (53, 3)),
        GIRL | PALM => w.counter.route == 0,
        SHOES => w.counter.route > 0,
        _ => true,
    }
}
pub(super) fn fitting(k: u16, w: Wicket, scene: usize) -> Prop {
    let pt = at(k, w, scene);
    let active = match k {
        STEP => w.desk.reaches(),
        BOARD => w.desk.tilt > 0.62,
        FLOUR => w.desk.seal,
        TALLY => w.desk.tally == 3,
        WEIGHT => w.counter.eye > 0,
        PALM => w.counter.palm,
        GIRL => w.counter.route != 0,
        _ => false,
    };
    let mut p = Prop::material(k, pt, active, enabled(k, w, scene));
    p.visible = shown(k, w, scene, pt);
    p.handle = Some(match k {
        BLOTTER | WEIGHT => Handle::Loose,
        TALLY if scene == 53 => Handle::Loose,
        STEP | TRAY | DRAWER | HAUL | STOOL => Handle::Rail,
        _ => Handle::Touch,
    });
    p
}
