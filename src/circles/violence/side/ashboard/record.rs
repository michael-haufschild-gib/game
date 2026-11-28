use super::{
    HAND, SHIFT, Shift,
    board::Board,
    path::{LAST, LIP, ROOM, START},
};
use crate::core::checkpoint::{slot, unit};
use std::cell::RefCell;
const N: usize = 16;
thread_local! {static DRAFT:RefCell<Option<[Option<f32>;N]>>=const{RefCell::new(None)};}
pub(super) fn clear() {
    DRAFT.take();
}
fn row(s: Shift) -> [f32; N] {
    let b = s.board;
    [
        s.phase.into(),
        s.x,
        s.pace,
        s.motion,
        b.wedge,
        b.bypass,
        b.angle,
        b.speed,
        b.stain,
        b.film,
        b.toe,
        b.attempts.into(),
        s.offer.into(),
        s.testing.into(),
        s.foot,
        s.lifting.into(),
    ]
}
#[unsafe(no_mangle)]
pub extern "C" fn ashboard_saved(i: u32) -> f32 {
    row(SHIFT.get())
        .get(i as usize)
        .copied()
        .unwrap_or_default()
}
#[unsafe(no_mangle)]
pub extern "C" fn ashboard_load_begin() {
    DRAFT.replace(Some([None; N]));
}
#[unsafe(no_mangle)]
pub extern "C" fn ashboard_load_value(i: u32, v: f32) -> u32 {
    DRAFT.with_borrow_mut(|d| {
        if let Some(slot) = d.as_mut().and_then(|r| r.get_mut(i as usize))
            && slot.is_none()
            && v.is_finite()
        {
            *slot = Some(v);
            return 1;
        }
        *d = None;
        0
    })
}
fn position(s: Shift, front: u32) -> bool {
    let unlocked = (front.saturating_sub(42) + 1) as f32 * ROOM;
    if s.x > unlocked || s.phase > 0 && front < 43 {
        return false;
    }
    match s.phase {
        0 | 1 => s.x == START,
        2 => (START..=LIP).contains(&s.x),
        3 | 4 => s.x == LIP && front >= 44,
        5 => (LIP..=LIP + 46.).contains(&s.x) && front >= 44,
        6 => (LIP + 46. ..=LAST).contains(&s.x),
        _ => s.x == LAST && front >= 45,
    }
}
fn unpack(a: [f32; N]) -> Option<Shift> {
    let [
        phase,
        x,
        pace,
        motion,
        wedge,
        bypass,
        angle,
        speed,
        stain,
        film,
        toe,
        attempt,
        offer,
        testing,
        foot,
        lift,
    ] = a;
    Some(Shift {
        phase: slot(phase, 8)?,
        x,
        pace,
        motion,
        offer: slot(offer, 2)?,
        testing: slot(testing, 1)? > 0,
        foot,
        lifting: slot(lift, 1)? > 0,
        board: Board {
            wedge,
            bypass,
            angle,
            speed,
            stain,
            film,
            toe,
            attempts: slot(attempt, 1)?,
        },
    })
}
fn decode(a: [f32; N], front: u32) -> Option<Shift> {
    let s = unpack(a)?;
    let b = s.board;
    let walked = (0. ..=125.).contains(&s.pace) && (s.phase >= 5) == (s.offer > 0);
    let units = [s.motion, b.wedge, b.bypass, b.stain, b.film, b.toe, s.foot]
        .into_iter()
        .all(unit);
    let beam = (-0.04..=0.45).contains(&b.angle) && (-1.4..=1.4).contains(&b.speed);
    let untouched = front >= 42 || a == row(Shift::new());
    let tried = s.phase >= 4 || s.board.attempts == 0 && !s.testing && s.board.toe == 0.;
    let deposit = s.phase >= 4 || b.stain == 0. && b.film == 0.;
    let offered = s.phase < 5 || s.offer == if b.stain > 0.25 { 2 } else { 1 };
    (walked && units && beam && untouched && tried && deposit && offered && position(s, front))
        .then_some(s)
}
#[unsafe(no_mangle)]
pub extern "C" fn ashboard_load_end(front: u32) -> u32 {
    let Some(raw) = DRAFT.take() else { return 0 };
    if raw.contains(&None) {
        return 0;
    }
    let Some(s) = decode(raw.map(Option::unwrap_or_default), front) else {
        return 0;
    };
    SHIFT.set(s);
    HAND.set(None);
    super::changed();
    1
}
