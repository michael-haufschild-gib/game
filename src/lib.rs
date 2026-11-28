//! The stage-machine ABI. All input uses coordinates in the 960 × 540 stage.
pub mod ashwood;
pub mod ashboard;
pub mod paytube;
pub mod basins;
pub mod breakwater;
mod bell;
pub mod callbell;
pub mod orchestra;
mod carpenter;
mod checkpoint;
pub mod drapery;
mod resonance;
mod rig;
mod row;
pub use resonance::{
    resonance_card, resonance_event, resonance_rake, resonance_report, resonance_reprint,
    resonance_restore, resonance_score, resonance_sequence, resonance_stroke,
};
mod stairs;
pub use checkpoint::{
    keeper_previous_passage, load_begin, load_begin_at, load_begin_width, load_commit, load_value,
    restore, save, save_len, save_phase,
};
mod float;
mod fraud;
pub use fraud::ink_sight;
mod gauge;
mod gluttony;
mod greed;
mod heresy;
pub use heresy::survey::{sight_fan, sight_restore};
pub use heresy::chapel::{chapel_air, chapel_crosswind};
mod household;
pub mod hungry;
pub use household::{family_record, family_restore, family_result};
mod hydraulics;
mod lust;
mod machine;
mod props;
pub mod scullery;
pub mod promptwalk;
pub mod peepshow;
pub mod hearing;
pub mod hearth;
pub mod icehands;
pub mod raincourt;
pub mod curtaincall;
pub mod backcourt;
pub mod daylight;
pub mod morning;
pub mod two_doors;
pub mod chairlight;
pub mod last_shirt;
pub mod roofseam;
pub mod gunwale;
pub mod truckle;
pub mod reliefseat;
mod seat;
mod side_stage;
mod station;
pub mod squall;
pub mod supper;
pub mod surface;
pub mod traverse;
mod treachery;
mod usher;
mod violence;
pub use violence::ends::{boardends_girl, boardends_move, boardends_restore, boardends_state};
pub mod wicket;
pub mod windwalk;
pub mod woodland;
pub mod understudy;
mod world;
mod wrath;
pub use wrath::deposition::{deposition_restore, deposition_value};

use props::Point;
use world::{Room, WORLD};

const TICK: f32 = 1.0 / 120.0;

pub(crate) fn bit(value: f32) -> bool {
    value == 0.0 || value == 1.0
}

#[unsafe(no_mangle)]
pub extern "C" fn scene_count() -> u32 {
    station::playable_count() as u32
}

#[unsafe(no_mangle)]
pub extern "C" fn reset(scene: u32) {
    if let Some(definition) = station::get(scene as usize) {
        checkpoint::discard();
        let station = (definition.start)();
        WORLD.with_borrow_mut(|world| {
            world.replace(Room::new(scene as usize, definition.fields, station))
        });
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn visit(scene: u32) -> u32 {
    let Some(definition) = station::get(scene as usize) else {
        return 0;
    };
    checkpoint::discard();
    WORLD.with_borrow_mut(|world| world.visit(scene as usize, definition));
    1
}

#[unsafe(no_mangle)]
pub extern "C" fn step(seconds: f32) {
    if !seconds.is_finite() || seconds <= 0.0 {
        return;
    }
    WORLD.with_borrow_mut(|world| {
        world.active.remainder += seconds.min(0.1);
        while world.active.remainder + f32::EPSILON >= TICK {
            world.active.station.tick(TICK);
            world.active.remainder = (world.active.remainder - TICK).max(0.0);
        }
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn count() -> u32 {
    WORLD.with_borrow(|world| world.active.station.count())
}

#[unsafe(no_mangle)]
pub extern "C" fn prop(id: u32, field: u32) -> f32 {
    WORLD.with_borrow(|world| {
        world
            .active
            .station
            .prop(id)
            .map_or(0.0, |item| item.field(field))
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn pick(x: f32, y: f32, radius: f32) -> i32 {
    let at = Point::new(x, y);
    if !at.valid() || !radius.is_finite() || radius <= 0.0 {
        return -1;
    }
    WORLD.with_borrow(|world| {
        (0..world.active.station.count())
            .filter_map(|id| {
                let item = world.active.station.prop(id)?;
                let d = item.at.distance(at);
                (item.interactive && item.visible && d <= radius).then_some((id, d))
            })
            .min_by(|a, b| a.1.total_cmp(&b.1))
            .map_or(-1, |item| item.0 as i32)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn grab(id: i32) {
    WORLD.with_borrow_mut(|world| world.active.station.grab(id));
}

#[unsafe(no_mangle)]
pub extern "C" fn drag_to(x: f32, y: f32) {
    let at = Point::new(x, y);
    if at.valid() {
        WORLD.with_borrow_mut(|world| world.active.station.drag(at));
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn release() {
    WORLD.with_borrow_mut(|world| world.active.station.release());
}

#[unsafe(no_mangle)]
pub extern "C" fn cancel() {
    WORLD.with_borrow_mut(|world| world.active.station.cancel());
}

#[unsafe(no_mangle)]
pub extern "C" fn inspect(id: i32) {
    WORLD.with_borrow_mut(|world| world.active.station.inspect(id));
}

#[unsafe(no_mangle)]
pub extern "C" fn meter(field: u32) -> f32 {
    WORLD.with_borrow(|world| world.active.station.meter(field))
}
