use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, pool, slope};
const WEIGH: &[Span] = &[
    deck(0., 106.),
    slope(106., 218., 423., 403.),
    ledge(218., 301., 403.),
    slope(301., 371., 403., 423.),
    deck(371., 960.),
];
const BRASS: &[Span] = &[
    deck(0., 747.),
    slope(747., 788., 423., 435.),
    pool(788., 885., 490., 428.),
    slope(885., 960., 435., 423.),
    ladder(885., 435., 485.),
];
const BEAM: &[Span] = &[
    deck(0., 94.),
    gap(94., 147., 467.),
    ledge(147., 214., 404.),
    slope(214., 288., 404., 423.),
    deck(288., 960.),
];
const CAGE: &[Span] = &[
    deck(0., 722.),
    ledge(722., 808., 363.),
    slope(808., 928., 363., 482.),
    slope(928., 960., 482., 482.),
    ladder(722., 363., 423.),
    overhead(94., 164., 385., 382.),
];
const OFFICE: &[Span] = &[
    slope(0., 55., 482., 423.),
    deck(55., 397.),
    slope(397., 458., 423., 408.),
    ledge(458., 543., 408.),
    slope(543., 614., 408., 423.),
    deck(614., 960.),
    overhead(781., 849., 385., 385.),
];
const WEIGHT: &[Span] = &[
    deck(0., 74.),
    ledge(74., 119., 397.),
    ledge(119., 181., 377.),
    slope(181., 273., 377., 423.),
    deck(273., 960.),
];
const DRAWBRIDGE: &[Span] = &[
    deck(0., 119.),
    pool(119., 185., 489., 430.),
    slope(185., 262., 423., 397.),
    ledge(262., 291., 397.),
    slope(291., 709., 470., 470.),
    ledge(709., 729., 397.),
    slope(729., 747., 397., 423.),
    ladder(291., 397., 470.),
    ladder(709., 397., 470.),
    slope(747., 821., 423., 395.),
    gap(821., 860., 461.),
    slope(860., 960., 395., 423.),
];
pub(crate) const SCENES: [&[Span]; 7] = [WEIGH, BRASS, BEAM, CAGE, OFFICE, WEIGHT, DRAWBRIDGE];
