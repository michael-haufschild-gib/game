//! The first circle: the drowned bell, the understudy's seat, the sandbag
//! stairs, the chalk carpenter, four feet of water, the little usher and the
//! uncounted row. The table index is the station's place in the campaign.
mod bell;
mod carpenter;
pub(crate) mod gauge;
mod row;
mod seat;
pub mod side;
mod stairs;
pub(crate) mod terrain;
mod usher;

use crate::core::station::Scene;
use bell::Bell;
use carpenter::Carpenter;
use gauge::Gauge;
use row::Row;
use seat::Seat;
use stairs::Stairs;
use usher::Usher;

pub(crate) const SCENES: [Scene; 7] = [
    Scene {
        start: || Box::new(Bell::new()),
        load: |data| Some(Box::new(Bell::restore(data.try_into().ok()?)?)),
        fields: 4,
    },
    Scene {
        start: || Box::new(Seat::new()),
        load: |data| Some(Box::new(Seat::restore(data.try_into().ok()?)?)),
        fields: 4,
    },
    Scene {
        start: || Box::new(Stairs::default()),
        load: |data| Some(Box::new(Stairs::restore(data)?)),
        fields: stairs::SIZE,
    },
    Scene {
        start: || Box::new(Carpenter::default()),
        load: |data| Some(Box::new(Carpenter::restore(data.try_into().ok()?)?)),
        fields: 5,
    },
    Scene {
        start: || Box::new(Gauge::default()),
        load: |data| Some(Box::new(Gauge::restore(data.try_into().ok()?)?)),
        fields: 7,
    },
    Scene {
        start: || Box::new(Usher::default()),
        load: |data| Some(Box::new(Usher::restore(data.try_into().ok()?)?)),
        fields: 5,
    },
    Scene {
        start: || Box::new(Row::default()),
        load: |data| Some(Box::new(Row::restore(data.try_into().ok()?)?)),
        fields: 9,
    },
];
