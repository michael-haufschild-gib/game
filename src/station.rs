//! Campaign order is the table index. One machine owns all mechanics and
//! projections of a station, regardless of the input device or render path.
use crate::bell::Bell;
use crate::carpenter::Carpenter;
use crate::gauge::Gauge;
use crate::props::{Point, Prop};
use crate::row::Row;
use crate::seat::Seat;
use crate::stairs::Stairs;
use crate::usher::Usher;

pub(crate) trait Station {
    fn count(&self) -> u32;
    fn prop(&self, id: u32) -> Option<Prop>;
    fn tick(&mut self, _dt: f32) {}
    fn grab(&mut self, id: i32);
    fn drag(&mut self, at: Point);
    fn release(&mut self);
    fn cancel(&mut self);
    fn inspect(&mut self, id: i32);
    fn meter(&self, field: u32) -> f32;
    fn saved(&self, field: usize) -> f32;
}

type Loader = fn(&[f32]) -> Option<Box<dyn Station>>;

pub(crate) struct Scene {
    pub(crate) start: fn() -> Box<dyn Station>,
    pub(crate) load: Loader,
    pub(crate) fields: usize,
}

pub(crate) const LIMBO: [Scene; 7] = [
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
        fields: crate::stairs::SIZE,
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

const CHAPTERS: &[&[Scene]] = &[
    &LIMBO,
    &crate::lust::SCENES,
    &crate::gluttony::SCENES,
    &crate::greed::SCENES,
    &crate::wrath::SCENES,
    &crate::heresy::SCENES,
    &crate::violence::SCENES,
    &crate::fraud::SCENES,
    &crate::treachery::SCENES,
    &crate::treachery::SQUARE,
];
// The published route ends where the native machine, painting, clues and
// browser interaction have been integrated. In-production machines can be
// exercised directly by known station ID while their scenery is being made.
const STAGED_STATIONS: usize = 64;
const STATIONS_PER_CHAPTER: usize = 7;

pub(crate) fn get(index: usize) -> Option<&'static Scene> {
    CHAPTERS
        .get(index / STATIONS_PER_CHAPTER)?
        .get(index % STATIONS_PER_CHAPTER)
}

pub(crate) fn playable_count() -> usize {
    let mut total = 0;
    for chapter in CHAPTERS {
        total += chapter.len();
        if chapter.len() < STATIONS_PER_CHAPTER {
            break;
        }
    }
    total.min(STAGED_STATIONS)
}
