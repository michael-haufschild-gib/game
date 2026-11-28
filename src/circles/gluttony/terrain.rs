use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, pool, slope};

pub(super) const BREAD_WICKET: &[Span] = &[
    deck(0., 77.),
    slope(77., 164., 423., 403.),
    slope(164., 246., 403., 423.),
    deck(246., 960.),
    overhead(748., 887., 382., 382.),
];

pub(super) const WASTE_RACE: &[Span] = &[
    deck(0., 103.),
    pool(103., 202., 489., 429.),
    deck(202., 781.),
    gap(781., 833., 463.),
    deck(833., 960.),
    ladder(202., 423., 486.),
];

pub(super) const BOWL_RAIL: &[Span] = &[
    deck(0., 65.),
    ledge(65., 166., 387.),
    slope(166., 249., 387., 423.),
    deck(249., 777.),
    slope(777., 841., 423., 399.),
    slope(841., 902., 399., 492.),
    slope(902., 960., 492., 492.),
    overhead(902., 960., 436., 435.),
    ladder(65., 387., 423.),
];
const RAIN: &[Span] = &[
    deck(0., 74.),
    slope(74., 125., 423., 440.),
    pool(125., 215., 489., 432.),
    slope(215., 278., 440., 423.),
    deck(278., 960.),
];
const LADLE: &[Span] = &[
    deck(0., 129.),
    ledge(129., 204., 393.),
    slope(204., 284., 393., 423.),
    deck(284., 751.),
    pool(751., 833., 473., 431.),
    deck(833., 960.),
];
const WINDOW: &[Span] = &[
    deck(0., 106.),
    slope(106., 198., 423., 388.),
    ledge(198., 241., 388.),
    slope(241., 312., 388., 423.),
    deck(312., 960.),
    overhead(789., 842., 382., 383.),
];
const PORTIONS: &[Span] = &[
    slope(0., 188., 492., 492.),
    slope(188., 268., 492., 423.),
    overhead(0., 179., 435., 436.),
    deck(268., 762.),
    ledge(762., 843., 386.),
    slope(843., 960., 386., 423.),
    ladder(762., 386., 423.),
];
pub(crate) const SCENES: [&[Span]; 7] = [
    RAIN,
    BREAD_WICKET,
    LADLE,
    WINDOW,
    WASTE_RACE,
    BOWL_RAIL,
    PORTIONS,
];
