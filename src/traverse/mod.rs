//! Fixed-step character body and the collision profile used to paint its stage.
mod actor;
pub(crate) mod washer;
mod company;
mod resume;
mod rides;
pub use rides::loads::ferry_previous_passage;
pub use rides::bridge::{bridge_previous_passage,bridge_heel};
pub(crate) use rides::bridge::{bodies as bridge_bodies,history as bridge_history};
use rides::loads::{Passenger, contact};
pub(crate) use rides::loads::{
    bridal_weight, displacement as ferry_displacement, service_earned as ferry_history,
};
pub use rides::{actor_board, ride, walkway};
mod terrain;
#[path = "../hearing/feet.rs"]
pub(crate) mod hearing_feet;
#[path = "../backcourt/feet.rs"]
pub(crate) mod court_feet;
pub mod windfolk;
pub use company::{guide_get, guide_reset, guide_restore, guide_step, guide_watch};
pub use company::sole_height;
pub use resume::{actor_posture, body_restore_on, body_resume_pose};
pub(crate) use resume::within_rail;

use actor::{Actor, MIN_X, Mode};
use std::cell::RefCell;

pub(crate) fn working_floor(scene:u32,x:f32)->f32 {
    let wx=scene as f32*terrain::WIDTH+x;
    terrain::sample(wx).height(wx)
}

pub(crate) fn bears_tread(center: f32, half: f32) -> bool {
    BODY.with_borrow(|body| {
        (body.x - center).abs() <= half
            && matches!(body.mode, Mode::Idle | Mode::Walk | Mode::Run | Mode::Crawl)
            && body.riding.is_none()
            && (terrain::sample(body.x).height(body.x) - body.y).abs() < 0.5
    })
}

const DT: f32 = 1.0 / 120.0;
thread_local! {static BODY:RefCell<Actor>=RefCell::new(Actor::apron(253.0,800.0));}

fn route_limit(x: f32) -> Option<f32> {
    if !x.is_finite() {
        return None;
    }
    let last = crate::scene_count() as f32 * terrain::WIDTH - MIN_X;
    Some(x.clamp(MIN_X, last.max(MIN_X)))
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_reset(x: f32, max_x: f32) {
    if let Some(limit) = route_limit(max_x)
        && x.is_finite()
    {
        let body = Actor::apron(x, limit);
        contact(Passenger::Mara, &body);
        BODY.replace(body);
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_restore(x: f32, y: f32, max_x: f32) {
    if let Some(limit) = route_limit(max_x)
        && x.is_finite()
        && y.is_finite()
    {
        let mut body = Actor::apron(x, limit);
        body.restore_height(y);
        contact(Passenger::Mara, &body);
        BODY.replace(body);
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_limit(max_x: f32) {
    let Some(limit) = route_limit(max_x) else {
        return;
    };
    BODY.with_borrow_mut(|a| {
        if a.x > limit {
            *a = Actor::apron(limit, limit);
            contact(Passenger::Mara, a);
        }
        a.limit = limit;
        a.target = a.target.min(limit);
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_go(x: f32, y: f32, pace: u32) {
    if !x.is_finite() || !y.is_finite() || pace > 2 {
        return;
    }
    BODY.with_borrow_mut(|a| {
        a.boarding = None;
        a.target = x.clamp(MIN_X, a.limit);
        a.target_y = y.clamp(130.0, 535.0);
        a.pace = pace;
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_stop() {
    BODY.with_borrow_mut(|a| {
        a.boarding = None;
        a.target = a.x;
        a.target_y = a.idle_aim();
        a.vx = 0.0;
        if matches!(a.mode, Mode::Walk | Mode::Run) {
            a.mode = Mode::Idle;
        }
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_tick(seconds: f32) {
    if !seconds.is_finite() || seconds <= 0.0 {
        return;
    }
    BODY.with_borrow_mut(|a| advance(a, seconds, Passenger::Mara));
}

fn advance(body: &mut Actor, seconds: f32, person: Passenger) {
    advance_body(body,seconds);
    contact(person, body);
}

fn advance_body(body: &mut Actor, seconds:f32){
    body.follow_deck(seconds.min(0.1));
    body.remainder += seconds.min(0.1);
    while body.remainder + f32::EPSILON >= DT {
        let from = body.x;
        let wet = body.immersion();
        body.tick(DT);
        if matches!(body.mode, Mode::Walk | Mode::Run | Mode::Crawl | Mode::Idle) {
            body.walked += body.x - from;
        }
        body.support_after_step();
        actor::immersion::displace(wet, body.immersion());
        body.remainder = (body.remainder - DT).max(0.0);
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn actor_get(i: u32) -> f32 {
    BODY.with_borrow(|a| field(a, i))
}

fn field(a: &Actor, i: u32) -> f32 {
    match i {
        0 => a.x,
        1 => a.y,
        2 => a.vx,
        3 => a.vy,
        4 => f32::from(a.mode as u8),
        5 => a.facing,
        6 => a.target,
        7 => a.anchor,
        8 => a.top,
        9 => terrain::sample(a.x).water,
        10 => a.target_y,
        11 => a.riding.map_or(0., |d| (d.scene + 1) as f32),
        12 => a.saved_feet().0,
        13 => a.saved_feet().1,
        14 => a.brace(),
        15 => a.walked,
        16 => a.riding.map_or(0., |d| d.edge(-1.)),
        17 => a.riding.map_or(0., |d| d.edge(1.)),
        18 => a.stroke,
        19 => a.line(terrain::sample(a.x)),
        20 => if a.mode == Mode::Swim { a.swim_effort } else { 0. },
        _ => 0.0,
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn terrain_count(scene: u32) -> u32 {
    if scene >= crate::scene_count() {
        0
    } else {
        terrain::profile(scene).len() as u32
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn terrain(scene: u32, index: u32, field: u32) -> f32 {
    if scene >= crate::scene_count() {
        0.0
    } else {
        terrain::field(scene, index, field)
    }
}
