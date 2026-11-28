//! Both entrances share real ground with the existing front route.
use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, slope};
const KEEPER: &[Span] = &[
    deck(0., 168.),
    gap(168., 211., 471.),
    deck(211., 273.),
    slope(273., 351., 423., 468.),
    slope(351., 650., 468., 468.),
    slope(650., 692., 468., 423.),
    deck(692., 775.),
    ledge(775., 846., 369.),
    slope(846., 960., 369., 423.),
    ladder(775., 369., 423.),
];
const PRESS: &[Span] = &[
    deck(0., 62.),
    ledge(62., 151., 382.),
    slope(151., 240., 382., 423.),
    deck(240., 283.),
    slope(283., 371., 423., 465.),
    slope(371., 650., 465., 465.),
    slope(650., 720., 465., 423.),
    deck(720., 799.),
    slope(799., 861., 423., 410.),
    slope(861., 960., 410., 423.),
];
pub(crate) fn profile(scene: u32) -> Option<&'static [Span]> {
    if crate::circles::treachery::side::daylight::current_side() != scene {
        return None;
    }
    match scene {
        61 => Some(KEEPER),
        62 => Some(PRESS),
        _ => None,
    }
}
