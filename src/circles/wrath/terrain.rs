use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, pool, slope};
const REACTION_FERRY: &[Span] = &[
    deck(0., 139.),
    slope(139., 263., 423., 377.),
    ledge(263., 305., 377.),
    pool(305., 375., 491., 396.),
    ledge(375., 422., 390.),
    pool(422., 505., 502., 396.),
    ledge(505., 553., 390.),
    pool(553., 674., 498., 396.),
    ledge(674., 720., 377.),
    slope(720., 798., 377., 423.),
    deck(798., 960.),
    ladder(305., 377., 486.),
    ladder(674., 377., 488.),
];

const MILL: &[Span] = &[
    deck(0., 98.),
    pool(98., 218., 492., 424.),
    deck(218., 761.),
    ledge(761., 820., 387.),
    slope(820., 960., 387., 423.),
    ladder(218., 423., 486.),
];
const FACES: &[Span] = &[
    deck(0., 159.),
    slope(159., 233., 423., 439.),
    pool(233., 316., 487., 431.),
    slope(316., 361., 439., 423.),
    deck(361., 698.),
    slope(698., 750., 423., 377.),
    ledge(750., 835., 377.),
    slope(835., 909., 377., 448.),
    slope(909., 960., 448., 448.),
];
const JETTY: &[Span] = &[
    slope(0., 78., 448., 448.),
    slope(78., 110., 448., 423.),
    deck(110., 113.),
    gap(113., 160., 464.),
    deck(160., 705.),
    ledge(705., 778., 404.),
    gap(778., 820., 459.),
    slope(820., 896., 404., 423.),
    deck(896., 960.),
];
const LOCK: &[Span] = &[
    deck(0., 90.),
    slope(90., 183., 423., 391.),
    ledge(183., 237., 391.),
    deck(237., 778.),
    pool(778., 865., 498., 429.),
    deck(865., 960.),
    ladder(865., 423., 490.),
];
const MUD: &[Span] = &[
    deck(0., 127.),
    slope(127., 192., 423., 439.),
    pool(192., 247., 481., 431.),
    slope(247., 297., 439., 423.),
    deck(297., 960.),
    overhead(732., 832., 383., 388.),
];
const BOAT: &[Span] = &[
    deck(0., 104.),
    pool(104., 169., 482., 432.),
    deck(169., 742.),
    slope(742., 803., 423., 403.),
    ledge(803., 854., 403.),
    slope(854., 960., 403., 423.),
];
pub(crate) const SCENES: [&[Span]; 7] = [REACTION_FERRY, MILL, FACES, JETTY, LOCK, MUD, BOAT];
