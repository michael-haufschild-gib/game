use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, pool, slope};
const FLY_FLOOR: &[Span] = &[
    slope(0., 111., 423., 414.),
    pool(111., 204., 491., 421.),
    deck(204., 271.),
    gap(271., 314., 465.),
    deck(314., 736.),
    ledge(736., 835., 373.),
    slope(835., 936., 373., 423.),
    deck(936., 960.),
    ladder(736., 373., 423.),
    ladder(204., 423., 480.),
];
const DRAW_DOOR: &[Span] = &[
    deck(0., 88.),
    slope(88., 192., 423., 398.),
    ledge(192., 225., 398.),
    deck(225., 746.),
    pool(746., 904., 495., 431.),
    deck(904., 960.),
    ladder(904., 423., 490.),
];
const PAWL_HOUSE: &[Span] = &[
    deck(0., 72.),
    ledge(72., 132., 367.),
    ledge(132., 196., 393.),
    slope(196., 247., 393., 423.),
    deck(247., 884.),
    gap(884., 934., 469.),
    deck(934., 960.),
    ladder(72., 367., 423.),
];
const CARPENTER: &[Span] = &[
    deck(0., 144.),
    gap(144., 186., 469.),
    deck(186., 770.),
    deck(770., 826.),
    slope(826., 859., 423., 491.),
    slope(859., 960., 491., 491.),
    overhead(861., 960., 429., 433.),
];
const SUMP: &[Span] = &[
    slope(0., 37., 491., 491.),
    slope(37., 66., 491., 423.),
    overhead(0., 34., 433., 431.),
    slope(66., 109., 423., 445.),
    pool(109., 222., 492., 435.),
    slope(222., 264., 445., 423.),
    deck(264., 960.),
];
const FLY_GALLERY: &[Span] = &[
    deck(0., 744.),
    ledge(744., 815., 353.),
    ledge(815., 858., 378.),
    slope(858., 960., 378., 423.),
    ladder(744., 353., 424.),
];
const BROKEN_WALK: &[Span] = &[
    deck(0., 744.),
    gap(744., 810., 473.),
    ledge(810., 857., 409.),
    slope(857., 903., 409., 423.),
    deck(903., 960.),
];
pub(crate) const SCENES: [&[Span]; 7] = [
    FLY_FLOOR,
    DRAW_DOOR,
    PAWL_HOUSE,
    CARPENTER,
    SUMP,
    FLY_GALLERY,
    BROKEN_WALK,
];
