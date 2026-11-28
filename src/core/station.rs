//! Campaign order is the table index. One machine owns all mechanics and
//! projections of a station, regardless of the input device or render path.
use crate::core::props::{Point, Prop};

/// The fixed step that every station machine advances by.
pub(crate) const TICK: f32 = 1.0 / 120.0;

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

const CHAPTERS: &[&[Scene]] = &[
    &crate::circles::limbo::SCENES,
    &crate::circles::lust::SCENES,
    &crate::circles::gluttony::SCENES,
    &crate::circles::greed::SCENES,
    &crate::circles::wrath::SCENES,
    &crate::circles::heresy::SCENES,
    &crate::circles::violence::SCENES,
    &crate::circles::fraud::SCENES,
    &crate::circles::treachery::SCENES,
    &crate::circles::square::SCENES,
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
