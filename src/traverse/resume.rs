//! Restoring a grip requires the saved hands to meet a live rail or an actual
//! ledge. The same checks apply to Mara and Silvio.
use super::actor::{HAND_REACH, WALL_STEP};
use super::rides::{self, Deck};
use super::{Actor, BODY, Mode, Passenger, terrain};
use std::cell::RefCell;
use std::thread::LocalKey;

const UNKNOWN: u32 = u32::MAX;
type Hold = (f32, f32, Option<Deck>);

fn traveller(person: u32) -> Option<(&'static LocalKey<RefCell<Actor>>, Passenger)> {
    match person {
        0 => Some((&BODY, Passenger::Mara)),
        1 => Some((&super::company::SILVIO, Passenger::Silvio)),
        _ => None,
    }
}

// A saved support distinguishes an upstairs bystander from a boarded passenger.
#[unsafe(no_mangle)]
pub extern "C" fn body_restore_on(person: u32, x: f32, y: f32, max_x: f32, support: u32) {
    let Some(limit) = super::route_limit(max_x) else {
        return;
    };
    if !x.is_finite() || !y.is_finite() || support > crate::scene_count() {
        return;
    }
    let Some((slot, passenger)) = traveller(person) else {
        return;
    };
    let mut body = Actor::apron(x, limit);
    body.restore_surface(y, Some(support));
    super::contact(passenger, &body);
    slot.replace(body);
}

pub(super) fn fixed_ledge(x: f32, y: f32, facing: f32) -> Option<Hold> {
    let ground = terrain::sample(x);
    let edge = if facing > 0. {
        ground.right
    } else {
        ground.left
    };
    let beyond = edge + 0.25 * facing;
    let top = terrain::sample(beyond).height(beyond);
    let floor = ground.height(x);
    if (edge - x).abs() > 2.2 || floor - top < WALL_STEP || y + 0.1 < top || y > floor + 0.1 {
        return None;
    }
    if y - top > HAND_REACH && !terrain::ladder_at(edge) {
        return None;
    }
    Some((edge, top, None))
}
pub(crate) fn within_rail(ahead: f32, drop: f32) -> bool {
    (-0.05..=2.2).contains(&ahead) && (-0.1..=HAND_REACH).contains(&drop)
}
fn moving_rail(x: f32, y: f32, facing: f32, support: u32) -> Option<Hold> {
    let inside = x + 2.2 * facing;
    let deck = rides::near(inside)?;
    let edge = deck.edge(-facing);
    let top = deck.height(edge);
    if support != UNKNOWN && support != deck.scene + 1 {
        return None;
    }
    let ahead = (edge - x) * facing;
    if !deck.contains(inside)
        || !within_rail(ahead, y - top)
    {
        return None;
    }
    Some((edge, top, Some(deck)))
}
fn hold_at(x: f32, y: f32, facing: f32, support: u32) -> Option<Hold> {
    if support == 0 {
        return fixed_ledge(x, y, facing);
    }
    if support != UNKNOWN {
        return moving_rail(x, y, facing, support);
    }
    let fixed = fixed_ledge(x, y, facing);
    let rail = moving_rail(x, y, facing, support);
    match (fixed, rail) {
        (Some(a), Some(b)) if (a.1 - b.1).abs() > 1. => None,
        (left, right) => left.or(right),
    }
}
pub(super) fn set_grip(body: &mut Actor, hold: Hold, y: f32, facing: f32) {
    (body.anchor, body.top, body.riding) = hold;
    body.y = y;
    body.target_y = y;
    body.target = body.x;
    body.facing = facing;
    body.mode = Mode::Hang;
    body.grip_age = 0.;
    body.vx = 0.;
    body.vy = 0.;
}
fn ambiguous_feet(body: &Actor, y: f32) -> bool {
    let street = terrain::sample(body.x);
    body.riding.is_some()
        || (y - street.height(body.x)).abs() < 1.
        || street.kind == terrain::Kind::Pool && y >= body.line(street) + 16.
}
pub(super) fn resume_rail(body: &mut Actor, y: f32, facing: f32, support: u32, vy: f32) {
    if let Some(hold) = moving_rail(body.x, y, facing, support) {
        set_grip(body, hold, y, facing);
        if vy < 0. {
            body.mode = Mode::Climb;
            body.grip_age = 0.18;
            body.vy = vy;
        }
    }
}

/// Stage a saved turn (0), a witnessed grip (1), or reconstruct missing old
/// posture only when ordinary standing and swimming cannot explain it (2).
#[unsafe(no_mangle)]
pub extern "C" fn body_resume_pose(
    person: u32,
    intent: u32,
    facing: f32,
    y: f32,
    support: u32,
) -> u32 {
    if intent > 2 || ![1., -1.].contains(&facing) || !(130. ..=540.).contains(&y) {
        return 0;
    }
    let Some((slot, passenger)) = traveller(person) else {
        return 0;
    };
    slot.with_borrow_mut(|body| {
        if intent == 0 {
            body.facing = facing;
            return 1;
        }
        if intent == 2 && ambiguous_feet(body, y) {
            return 0;
        }
        let Some(hold) = hold_at(body.x, y, facing, support) else {
            return 0;
        };
        set_grip(body, hold, y, facing);
        super::contact(passenger, body);
        1
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_posture(grip: u32, facing: f32) -> u32 {
    if grip > 1 {
        return 0;
    }
    let y = BODY.with_borrow(|body| body.y);
    body_resume_pose(0, grip, facing, y, UNKNOWN)
}
