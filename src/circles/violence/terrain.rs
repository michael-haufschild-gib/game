use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, pool, slope};
const OCHRE: &[Span] = &[
    deck(0., 84.),
    slope(84., 150., 423., 437.),
    pool(150., 236., 494., 427.),
    slope(236., 304., 437., 423.),
    deck(304., 960.),
    ladder(236., 437., 486.),
];
const HANDS: &[Span] = &[
    deck(0., 774.),
    ledge(774., 815., 397.),
    ledge(815., 864., 374.),
    slope(864., 960., 374., 423.),
    overhead(159., 224., 380., 384.),
];
const CANOPY: &[Span] = &[
    deck(0., 214.),
    slope(214., 293., 423., 410.),
    ledge(293., 396., 410.),
    slope(396., 461., 410., 423.),
    deck(461., 960.),
    overhead(654., 751., 381., 389.),
];
const BRAKE: &[Span] = &[
    deck(0., 95.),
    gap(95., 139., 466.),
    deck(139., 761.),
    slope(761., 835., 423., 398.),
    ledge(835., 879., 398.),
    slope(879., 899., 398., 408.),
    ledge(899., 911., 408.),
    slope(911., 933., 408., 423.),
    deck(933., 960.),
];
const SILL: &[Span] = &[
    deck(0., 109.),
    ledge(109., 177., 385.),
    slope(177., 272., 385., 423.),
    deck(272., 837.),
    slope(837., 926., 423., 488.),
    slope(926., 960., 488., 488.),
    overhead(737., 839., 380., 381.),
];
const TROLLEY: &[Span] = &[
    slope(0., 190., 488., 488.),
    slope(190., 284., 488., 423.),
    deck(284., 396.),
    slope(396., 467., 423., 391.),
    ledge(467., 495., 391.),
    gap(495., 659., 453.),
    ledge(659., 706., 391.),
    slope(706., 790., 391., 423.),
    deck(790., 960.),
    ladder(495., 391., 453.),
    ladder(659., 391., 453.),
];
const TWO_PATHS: &[Span] = &[
    deck(0., 85.),
    ledge(85., 134., 394.),
    ledge(134., 196., 373.),
    slope(196., 287., 373., 423.),
    deck(287., 751.),
    gap(751., 799., 466.),
    deck(799., 960.),
];
pub(crate) const SCENES: [&[Span]; 7] = [OCHRE, HANDS, CANOPY, BRAKE, SILL, TROLLEY, TWO_PATHS];
