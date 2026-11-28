use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, pool, slope};
const SIGN: &[Span] = &[
    deck(0., 132.),
    slope(132., 225., 423., 397.),
    ledge(225., 289., 397.),
    slope(289., 359., 397., 423.),
    deck(359., 960.),
];
const PLATE: &[Span] = &[
    deck(0., 774.),
    gap(774., 825., 465.),
    deck(825., 960.),
    overhead(94., 183., 385., 381.),
];
const INK: &[Span] = &[
    deck(0., 736.),
    slope(736., 793., 423., 436.),
    pool(793., 896., 489., 430.),
    slope(896., 960., 436., 423.),
    ladder(896., 436., 487.),
];
const FOLD: &[Span] = &[
    deck(0., 111.),
    ledge(111., 171., 395.),
    slope(171., 245., 395., 423.),
    deck(245., 817.),
    slope(817., 891., 423., 341.),
    ledge(891., 960., 341.),
    overhead(742., 816., 383., 381.),
];
const FORGER: &[Span] = &[
    ledge(0., 42., 341.),
    slope(42., 103., 341., 423.),
    gap(103., 145., 464.),
    slope(145., 229., 423., 393.),
    ledge(229., 281., 393.),
    slope(281., 350., 393., 423.),
    deck(350., 960.),
];
const PRESS: &[Span] = &[
    deck(0., 332.),
    slope(332., 403., 423., 409.),
    ledge(403., 558., 409.),
    slope(558., 626., 409., 423.),
    deck(626., 960.),
];
const HAND: &[Span] = &[
    deck(0., 86.),
    pool(86., 156., 481., 433.),
    deck(156., 749.),
    ledge(749., 812., 399.),
    slope(812., 901., 399., 423.),
    deck(901., 960.),
];
pub(crate) const SCENES: [&[Span]; 7] = [SIGN, PLATE, INK, FOLD, FORGER, PRESS, HAND];
