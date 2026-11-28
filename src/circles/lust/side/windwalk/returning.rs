use super::{WORKS, fittings, preview};

pub(crate) const WORLD: f32 = 13. * 960.;
pub(crate) const BERTH: f32 = WORLD + 61.;
pub(crate) const LANDING: f32 = WORLD + 156.;
pub(crate) const FLOOR: f32 = 423.;
pub(crate) const HALF: f32 = 12.;

pub(crate) fn car() -> Option<f32> {
    let works = WORKS.get();
    (works.branch != 0).then(|| {
        let stroke = preview(fittings::RETURN, works.stroke);
        BERTH + (LANDING - BERTH) * stroke
    })
}

pub(crate) fn passenger(branch: u8) -> usize {
    if branch == 1 { 0 } else { 2 }
}

pub(crate) fn receive() {
    let mut work = WORKS.get();
    if work.branch != 0
        && !work.served
        && work.stroke >= 0.99
        && crate::physics::traverse::windfolk::at_landing(work.branch)
    {
        work.served = true;
        WORKS.set(work);
    }
}

/// A person who missed the cradle waits on the near boards for its return.
/// Someone who has boarded keeps their own feet on the moving support.
pub(crate) fn mark(i: usize, aboard: bool) -> Option<f32> {
    let w = WORKS.get();
    let car = car()?;
    if i != passenger(w.branch) {
        return match i {
            0 => Some(WORLD + 39.),
            1 => Some(WORLD + 174.),
            _ => None,
        };
    }
    if w.served {
        return Some(LANDING + 10.);
    }
    Some(if aboard || car <= BERTH + HALF {
        car
    } else {
        BERTH - HALF - 2.
    })
}
