use super::{
    HAND, RIVER,
    boat::{Hull, LOWER, START},
    rig::Rig,
};
use crate::{
    circles::wrath::side::hearing::feet,
    core::checkpoint::{slot, unit},
};
use std::cell::RefCell;
const PARTS: usize = 19;
const FIELDS: usize = PARTS + feet::WIDTH;
thread_local! {static DRAFT:RefCell<Option<[Option<f32>;FIELDS]>>=const{RefCell::new(None)};}
pub(super) fn clear() {
    DRAFT.take();
}
fn fields(s: Rig) -> [f32; PARTS] {
    let h = s.hull;
    [
        s.phase.into(),
        s.route.into(),
        s.warp,
        s.tray,
        s.cargo.into(),
        s.chair,
        s.board,
        h.x,
        h.vx,
        h.sink,
        h.vy,
        h.roll,
        h.omega,
        h.flow,
        s.views.into(),
        s.caught.into(),
        s.handed.into(),
        s.heard[0],
        s.heard[1],
    ]
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_saved(i: usize) -> f32 {
    if i < PARTS {
        return fields(RIVER.get())[i];
    }
    if i < FIELDS {
        return feet::saved(i - PARTS);
    }
    0.
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_load_begin() {
    DRAFT.replace(Some([None; FIELDS]));
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_load_value(i: usize, value: f32) -> u32 {
    DRAFT.with_borrow_mut(|d| {
        if let Some(slot) = d.as_mut().and_then(|r| r.get_mut(i))
            && slot.is_none()
            && value.is_finite()
        {
            *slot = Some(value);
            return 1;
        }
        *d = None;
        0
    })
}
fn plausible(s: Rig) -> bool {
    let cargo = match s.cargo {
        1 => s.tray < 0.19,
        2 => s.tray > 0.83,
        _ => true,
    };
    let phase = match s.phase {
        0 | 1 => s.route == 0,
        _ => s.route == s.cargo && s.route > 0,
    };
    let proof = if s.phase == 5 {
        s.heard.iter().all(|&n| (0.49..=1.).contains(&n))
    } else {
        s.heard == [0.; 2]
    };
    [s.warp, s.tray, s.chair, s.board, s.hull.flow]
        .into_iter()
        .all(unit)
        && cargo
        && phase
        && proof
        && (!s.handed || s.phase == 5)
}
fn decode(r: &[f32; FIELDS]) -> Option<Rig> {
    let hull = Hull {
        x: r[7],
        vx: r[8],
        sink: r[9],
        vy: r[10],
        roll: r[11],
        omega: r[12],
        flow: r[13],
    };
    if !(START..=LOWER).contains(&hull.x)
        || hull.vx.abs() > 152.1
        || !(-2. ..=19.).contains(&hull.sink)
        || hull.vy.abs() > 55.
        || hull.roll.abs() > 0.161
        || hull.omega.abs() > 0.8
    {
        return None;
    }
    let s = Rig {
        phase: slot(r[0], 6)?,
        route: slot(r[1], 2)?,
        warp: r[2],
        tray: r[3],
        cargo: slot(r[4], 2)?,
        chair: r[5],
        board: r[6],
        hull,
        views: slot(r[14], 31)?,
        caught: slot(r[15], 1)? != 0,
        handed: slot(r[16], 1)? != 0,
        heard: [r[17], r[18]],
    };
    plausible(s).then_some(s)
}
#[unsafe(no_mangle)]
pub extern "C" fn hearing_load_end(frontier: u32) -> u32 {
    let Some(d) = DRAFT.take() else {
        return 0;
    };
    if d.contains(&None) {
        return 0;
    }
    let r = d.map(Option::unwrap_or_default);
    let Some(s) = decode(&r) else {
        return 0;
    };
    if s.phase == 0 {
        if r[..PARTS] != fields(Rig::new()) {
            return 0;
        }
        super::hearing_reset();
        return 1;
    }
    if frontier < 31 || !feet::valid(&r[PARTS..]) || !on_deck(s.hull, &r[PARTS..]) {
        return 0;
    }
    RIVER.set(s);
    HAND.set(None);
    feet::load(&r[PARTS..]);
    1
}
fn on_deck(h: Hull, folk: &[f32]) -> bool {
    folk.chunks_exact(6).all(|p| {
        let x = p[0] - super::boat::BASE;
        if p[5] == 0. {
            return true;
        }
        let feet = (x - h.x).abs() <= super::boat::HALF + 0.02 && (h.deck(x) - p[1]).abs() < 6.;
        let edge = h.x - p[4] * super::boat::HALF;
        let hands = crate::physics::traverse::within_rail((edge - x) * p[4], p[1] - h.deck(edge));
        (p[5] > 0. && feet) || hands
    })
}
