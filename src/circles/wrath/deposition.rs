//! Ada has one physical rubbing. The fold carries an actual float height and
//! the offset of the mud print on the paper across parked/reloaded stations.
use super::material::{Fitting, xy};
use crate::core::checkpoint::slot;
use crate::core::props::{Point, Prop};
use crate::physics::traverse::actor_get;
use std::cell::Cell;

const DRY: f32 = -1.0;
/// Both equal-area lock chambers contain 1.30 units in total.
pub(super) const DATUM: f32 = 422.0 - 82.0 * 0.65;
pub(super) const CLIP: Point = xy(632.0, 353.0);
const ALIGNED: f32 = 3.2;

#[derive(Clone, Copy, PartialEq)]
#[repr(u8)]
enum Place {
    Box,
    Belt,
    Gauge,
    Filed,
}

#[derive(Clone, Copy)]
struct Paper {
    place: Place,
    tide: f32,
    print: f32,
}
impl Paper {
    const BOX: Self = Self {
        place: Place::Box,
        tide: DRY,
        print: DRY,
    };
    fn aligned(self) -> bool {
        self.print != DRY && (self.print - DATUM).abs() <= ALIGNED
    }
    fn checked(place: f32, tide: f32, print: f32) -> Option<Self> {
        let place =
            [Place::Box, Place::Belt, Place::Gauge, Place::Filed][usize::from(slot(place, 3)?)];
        let candidate = Self { place, tide, print };
        let water = tide == DRY || (315.3..=422.1).contains(&tide);
        let impression = DATUM + (DATUM - tide) * 0.29;
        let stamped = print == DRY || (tide != DRY && (print - impression).abs() <= 4.41);
        let kept = place != Place::Box || (tide == DRY && print == DRY);
        (water && stamped && kept && (place != Place::Filed || candidate.aligned()))
            .then_some(candidate)
    }
}
thread_local! {static SHEET:Cell<Paper>=const {Cell::new(Paper::BOX)};}

fn update(change: impl FnOnce(&mut Paper)) {
    SHEET.with(|cell| {
        let mut sheet = cell.get();
        change(&mut sheet);
        cell.set(sheet);
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn deposition_restore(place: f32, tide: f32, print: f32) -> u32 {
    let Some(paper) = Paper::checked(place, tide, print) else {
        return 0;
    };
    SHEET.set(paper);
    1
}
#[unsafe(no_mangle)]
pub extern "C" fn deposition_value(field: u32) -> f32 {
    let paper = SHEET.get();
    match field {
        0 => f32::from(paper.place as u8),
        1 => paper.tide,
        2 => paper.print,
        _ => 0.0,
    }
}

pub(super) fn recover() {
    update(|sheet| {
        if sheet.place == Place::Box {
            sheet.place = Place::Belt;
        }
    });
}

pub(super) fn item(scene: u32) -> Prop {
    let sheet = SHEET.get();
    let x = actor_get(0) - 960.0 * scene as f32;
    let worn = sheet.place == Place::Belt && (0.0..960.0).contains(&x);
    let mounted = scene == 34 && sheet.place == Place::Gauge;
    let at = if worn {
        xy(
            (x + 7.0 * actor_get(5)).clamp(0.0, 960.0),
            actor_get(1) - 46.0,
        )
    } else {
        CLIP
    };
    let mut prop = Fitting::Rubbing.at(at, mounted, worn || mounted);
    prop.visible = worn || mounted;
    prop
}

pub(super) fn wash(at: Point, floats: [Point; 2]) {
    let Some(index) = crate::core::rig::nearest(at, &floats, 24.) else {
        return;
    };
    update(|sheet| {
        if sheet.place == Place::Belt {
            sheet.tide = floats[index].y;
            sheet.print = DRY;
        }
    });
}

pub(super) fn blot(at: Point, knot: Point, paid: f32) {
    if paid < 0.94 || at.distance(knot) > 20. {
        return;
    }
    update(|sheet| {
        if sheet.place == Place::Belt && sheet.tide != DRY {
            // The fold is hung by its wet line. The silt hits farther up the paper
            // when the first chamber was sampled high. The hand controls the register.
            sheet.print = DATUM + (DATUM - sheet.tide) * 0.29 + (at.y - knot.y) * 0.22;
        }
    });
}

pub(super) fn mount(at: Point) {
    update(|sheet| {
        if matches!(sheet.place, Place::Belt | Place::Gauge) {
            sheet.place = if at.distance(CLIP) < 24. {
                Place::Gauge
            } else {
                Place::Belt
            };
        }
    });
}
pub(super) fn readable() -> bool {
    let sheet = SHEET.get();
    sheet.place == Place::Gauge && sheet.aligned()
}
pub(super) fn return_to_ada() {
    if readable() {
        update(|sheet| sheet.place = Place::Filed);
    }
}
