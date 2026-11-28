// Reliefs sit at chest height on the reading dais. The smoke flue then forces
// even the officials who built it to pass beneath its sill on their knees.
use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, slope};

const BURIAL: &[Span] = &[
    deck(0., 82.),
    slope(82., 185., 423., 386.),
    ledge(185., 339., 386.),
    slope(339., 401., 386., 423.),
    deck(401., 831.),
    gap(831., 876., 457.),
    deck(876., 960.),
];
const CHAPEL: &[Span] = &[
    deck(0., 789.),
    ledge(789., 863., 384.),
    slope(863., 960., 384., 423.),
    overhead(66., 208., 380., 385.),
    ladder(789., 384., 423.),
];
const SCRIPTURES: &[Span] = &[
    deck(0., 115.),
    gap(115., 169., 468.),
    deck(169., 422.),
    slope(422., 512., 423., 390.),
    ledge(512., 603., 390.),
    slope(603., 667., 390., 423.),
    deck(667., 960.),
];
const NICHES: &[Span] = &[
    deck(0., 94.),
    ledge(94., 179., 371.),
    ledge(179., 223., 395.),
    deck(223., 764.),
    slope(764., 854., 423., 402.),
    slope(854., 960., 402., 423.),
    ladder(94., 371., 423.),
];
const CISTERN: &[Span] = &[
    deck(0., 76.),
    slope(76., 131., 423., 407.),
    ledge(131., 181., 407.),
    gap(181., 216., 460.),
    deck(216., 812.),
    ledge(812., 864., 394.),
    deck(864., 960.),
];
const PROMPT_DESK: &[Span] = &[
    deck(0., 103.),
    gap(103., 157., 462.),
    deck(157., 849.),
    deck(849., 885.),
    deck(885., 896.),
    deck(896., 960.),
    overhead(770., 917., 383., 379.),
];
const GRATE: &[Span] = &[
    deck(0., 117.),
    slope(117., 218., 423., 400.),
    slope(218., 266., 400., 423.),
    deck(266., 753.),
    ledge(753., 819., 365.),
    gap(819., 867., 409.),
    ledge(867., 902., 365.),
    slope(902., 960., 365., 423.),
    ladder(753., 365., 423.),
];

pub(crate) const SCENES: [&[Span]; 7] = [
    BURIAL,
    CHAPEL,
    SCRIPTURES,
    NICHES,
    CISTERN,
    PROMPT_DESK,
    GRATE,
];
