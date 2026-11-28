//! The ice is load-bearing. Only the crushed edge gaps admit the body. The
//! return rack of the press becomes the gradual kerb of the waking street.
use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, slope};

const FROST: &[Span] = &[
    deck(0., 81.),
    slope(81., 162., 423., 400.),
    gap(162., 206., 452.),
    slope(206., 273., 400., 423.),
    deck(273., 768.),
    ledge(768., 838., 384.),
    slope(838., 960., 384., 423.),
];
const SPOON: &[Span] = &[
    deck(0., 744.),
    slope(744., 821., 423., 393.),
    ledge(821., 887., 393.),
    deck(887., 960.),
    overhead(92., 219., 382., 383.),
];
const FLOES: &[Span] = &[
    deck(0., 89.),
    gap(89., 142., 468.),
    ledge(142., 196., 413.),
    gap(196., 235., 464.),
    deck(235., 787.),
    slope(787., 841., 423., 405.),
    slope(841., 960., 405., 423.),
];
const FRAME: &[Span] = &[
    deck(0., 121.),
    ledge(121., 198., 371.),
    slope(198., 268., 371., 423.),
    deck(268., 700.),
    deck(700., 729.),
    deck(729., 758.),
    deck(758., 814.),
    deck(814., 870.),
    deck(870., 884.),
    deck(884., 898.),
    deck(898., 960.),
    ladder(121., 371., 423.),
    ladder(758., 423., 477.),
    ladder(870., 423., 477.),
];
const COMPOSING: &[Span] = &[
    deck(0., 63.),
    slope(63., 194., 423., 396.),
    slope(194., 264., 396., 423.),
    deck(264., 960.),
    overhead(779., 900., 385., 378.),
];
const KEEPER: &[Span] = &[
    deck(0., 168.),
    gap(168., 211., 471.),
    deck(211., 775.),
    ledge(775., 846., 369.),
    slope(846., 960., 369., 423.),
    ladder(775., 369., 423.),
];
const PRESS: &[Span] = &[
    deck(0., 62.),
    ledge(62., 151., 382.),
    slope(151., 240., 382., 423.),
    deck(240., 799.),
    slope(799., 861., 423., 410.),
    slope(861., 960., 410., 423.),
];
pub(crate) const SQUARE: &[Span] = &[
    deck(0., 146.),
    slope(146., 223., 423., 414.),
    ledge(223., 294., 414.),
    slope(294., 366., 414., 423.),
    deck(366., 735.),
    slope(735., 791., 423., 416.),
    ledge(791., 960., 416.),
];
pub(crate) const SCENES: [&[Span]; 7] = [FROST, SPOON, FLOES, FRAME, COMPOSING, KEEPER, PRESS];
