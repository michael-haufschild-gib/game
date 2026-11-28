use super::yard::{HOME, Yard};
use crate::core::props::{Handle, Point, Prop};
pub(super) const FRAME: u16 = 1300;
pub(super) const SHAVING: u16 = 1301;
pub(super) const LID: u16 = 1302;
pub(super) const FEET: u16 = 1303;
pub(super) const SLING: u16 = 1304;
pub(super) const EYE: u16 = 1305;
pub(super) const BIGHT: u16 = 1306;
pub(super) const SHEAVE: u16 = 1307;
pub(super) const DRUM: u16 = 1308;
pub(super) const TOW: u16 = 1309;
pub(super) const NET: u16 = 1310;
pub(super) const HAUL: u16 = 1311;
pub(super) const BOX: u16 = 1312;
pub(super) const CHALK: u16 = 1313;
pub(super) const SILL: u16 = 1314;
pub(super) const CLEAT: u16 = 1315;
pub(super) const TRY: u16 = 1316;
pub(super) const fn pieces(scene: usize) -> &'static [u16] {
    match scene {
        56 => &[FRAME, TRY],
        57 => &[SHAVING],
        59 => &[
            LID, FEET, SLING, EYE, BIGHT, SHEAVE, DRUM, TOW, NET, HAUL, CHALK, CLEAT,
        ],
        60 => &[SILL],
        62 => &[BOX],
        _ => &[],
    }
}
pub(super) fn point(kind: u16, y: Yard) -> Point {
    match kind {
        FRAME => Point::new(160., 364.),
        TRY => Point::new(188., 383.),
        SHAVING => Point::new(750., 359.),
        LID => {
            if y.cover {
                Point::new(733., 407.)
            } else {
                Point::new(654., 398.)
            }
        }
        FEET => Point::new(732., 379.),
        SLING => {
            if y.sling > 0 {
                point(EYE, y)
            } else {
                Point::new(702., 348.)
            }
        }
        EYE => Point::new(y.sledge + 11., y.top - 15.),
        BIGHT => {
            if y.sling == 2 {
                point(SHEAVE, y)
            } else {
                Point::new(720., 390.)
            }
        }
        SHEAVE => Point::new(890., 345.),
        DRUM => Point::new(872. + 43. * y.tension, 382.),
        TOW => Point::new(
            if y.tow == 0 {
                HOME - 24.
            } else {
                y.guide() - 12.
            },
            365.,
        ),
        NET => Point::new(814., 462.),
        HAUL => Point::new(725., 354.),
        CLEAT => Point::new(740., 337.),
        BOX => Point::new(805., 356.),
        SILL => Point::new(175., 358.),
        _ => Point::new(775., 332.),
    }
}
pub(super) fn stock(kind: u16, y: Yard) -> Prop {
    let moving = y.route == 0;
    let free = match kind {
        LID => moving && (!y.cover || super::can_unseat(y)),
        SLING => y.sling == 0 && moving,
        BIGHT => y.sling == 1 && moving,
        DRUM => y.sling == 2 && moving,
        CLEAT => moving && y.tow > 0 && (!y.net() || y.salvage == 2),
        TOW => moving && y.tow < 2,
        NET => y.net() && y.salvage == 0,
        HAUL => y.net() && y.salvage == 1,
        _ => true,
    };
    let set = match kind {
        LID | FEET => y.cover,
        SLING | EYE => y.sling > 0,
        BIGHT | SHEAVE => y.sling == 2,
        DRUM => y.lift() > 0.74,
        TOW => y.tow != 0,
        HAUL => y.salvage == 2,
        _ => false,
    };
    let handle = match kind {
        LID | SLING | BIGHT => Handle::Loose,
        DRUM | TRY => Handle::Rail,
        _ => Handle::Touch,
    };
    let mut prop = Prop::material(kind, point(kind, y), set, free);
    prop.visible = match kind {
        TRY => y.tow == 0 && !y.sheets.broken && y.route == 0,
        NET => y.net(),
        BIGHT => y.sling >= 1,
        HAUL => y.sheets.broken,
        _ => true,
    };
    prop.handle = Some(handle);
    prop
}
