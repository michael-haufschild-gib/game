use crate::physics::traverse::terrain::{Span, deck, gap, ladder, ledge, overhead, pool, slope};
const fn net(a: f32, b: f32, y: f32, end: f32) -> Span {
    Span::new(
        crate::physics::traverse::terrain::Kind::Gap,
        a,
        b,
        y,
        end,
        0.,
    )
}
const WIND_ARCH: &[Span] = &[
    deck(0., 80.),
    slope(80., 155., 423., 394.),
    gap(155., 211., 470.),
    slope(211., 256., 394., 423.),
    deck(256., 747.),
    slope(747., 801., 423., 363.),
    ledge(801., 917., 363.),
    slope(917., 951., 363., 423.),
    deck(951., 960.),
];
// The counterwind reaches the boots before the moving flags do.
const FLAG_LOFT: &[Span] = &[
    deck(0., 137.),
    slope(137., 221., 423., 400.),
    ledge(221., 266., 400.),
    deck(266., 788.),
    gap(788., 830., 461.),
    deck(830., 960.),
];
const ELBOW: &[Span] = &[
    deck(0., 119.),
    slope(119., 196., 423., 409.),
    ledge(196., 243., 409.),
    slope(243., 308., 409., 423.),
    deck(308., 753.),
    slope(753., 802., 423., 473.),
    slope(802., 922., 473., 473.),
    slope(922., 956., 473., 423.),
    deck(956., 960.),
    overhead(637., 750., 379., 382.),
];
const LOVERS: &[Span] = &[
    deck(0., 152.),
    pool(152., 219., 479., 431.),
    deck(219., 726.),
    slope(726., 808., 423., 387.),
    ledge(808., 870., 359.),
    net(870., 960., 436., 450.),
    ladder(870., 359., 436.),
];
const WEDDING: &[Span] = &[
    net(0., 96., 450., 436.),
    ledge(96., 167., 359.),
    slope(167., 282., 359., 423.),
    deck(282., 427.),
    ledge(427., 459., 346.),
    deck(459., 960.),
    ladder(427., 346., 423.),
    ladder(459., 346., 423.),
    ladder(96., 359., 436.),
];
const TORN: &[Span] = &[
    deck(0., 718.),
    slope(718., 785., 423., 444.),
    gap(785., 827., 470.),
    slope(827., 899., 444., 423.),
    deck(899., 960.),
    overhead(74., 169., 385., 379.),
];
const DRUM: &[Span] = &[
    deck(0., 82.),
    gap(82., 144., 467.),
    deck(144., 756.),
    slope(756., 828., 423., 387.),
    ledge(828., 862., 387.),
    slope(862., 960., 387., 423.),
];
pub(crate) const SCENES: [&[Span]; 7] = [FLAG_LOFT, WIND_ARCH, ELBOW, LOVERS, WEDDING, TORN, DRUM];
