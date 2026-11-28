use super::Girl;
use crate::core::props::Point;
use crate::physics::traverse::actor_get;
use crate::circles::violence::hardware::{Piece, p};
use crate::{meter, prop};

const WEST_LIP: f32 = 751.;
const EAST_LIP: f32 = 799.;

fn mara_boot(scene: u32, palm: Point) -> Option<Point> {
    let boot = p(actor_get(0) - scene as f32 * 960., actor_get(1));
    let grounded = actor_get(4) <= 2. && (boot.y - 423.).abs() <= 3.;
    let reach = (palm.x - boot.x).abs() <= 42. && (10. ..=76.).contains(&(boot.y - palm.y));
    (grounded && reach && palm.valid()).then_some(boot)
}

fn original(board: u32, hand: Point) -> bool {
    if meter(3) != 1. || prop(board, 0) != f32::from(Piece::Board as u16) {
        return false;
    }
    // Both ends are sound handholds. Slot order is the operator's own.
    (hand.x - prop(board, 1)).abs() <= 24.5 && (hand.y - prop(board, 2)).abs() <= 6.
}

fn girl_at(girl: Girl, x: f32, hand: Point) -> bool {
    (girl.boot.y - 423.).abs() <= 3.
        && (girl.boot.x - x).abs() <= 7.
        && girl.boot.x >= EAST_LIP + 6.
        && girl.palm.distance(hand) <= 6.
}

fn across(palm: Point, girl: Option<Girl>) -> bool {
    let Some(g) = girl else { return false };
    let span = palm.distance(g.palm);
    palm.distance(p(747., 389.)) <= 6. && girl_at(g, 809., p(790., 389.))
        && (37. ..=49.).contains(&span)
}

fn meet(palm: Point, girl: Option<Girl>) -> bool {
    let Some(g) = girl else { return false };
    palm.distance(p(829., 386.)) <= 6. && girl_at(g, 845., p(829., 386.))
        && palm.distance(g.palm) <= 5.
}

fn on_west(from: u8, to: u8, palm: Point, girl: Option<Girl>) -> bool {
    match (from, to) {
        (0, 1) | (1, 0) => original(4, palm),
        (1, 2) | (2, 1) => palm.distance(p(743., 392.)) <= 7.,
        (2, 3) | (3, 2) => original(5, palm),
        (3, 4) => palm.distance(p(743., 387.)) <= 7.,
        (4, 5) => across(palm, girl),
        _ => false,
    }
}

pub(super) fn admitted(from: u8, to: u8, palm: Point, girl: Option<Girl>) -> bool {
    if (from, to) == (8, 9) {
        return mara_boot(55, palm).is_some() && palm.distance(p(392., 404.)) <= 7.;
    }
    let Some(boot) = mara_boot(48, palm) else { return false };
    if boot.x < WEST_LIP { return on_west(from, to, palm, girl); }
    if boot.x < EAST_LIP { return false; }
    match (from, to) {
        (5, 6) | (6, 5) => meet(palm, girl),
        (6, 7) | (7, 8) | (8, 7) => palm.distance(p(880., 391.)) <= 7.,
        _ => false,
    }
}
