use super::fixtures::{Part, landing, sliding_length, spot};
use super::score::Score;
use crate::core::props::Point;
use Part::*;

pub(super) fn setting(site: usize, s: &mut Score, p: Part, at: Point) -> u8 {
    match p {
        Cap => {
            let id = landing(site, at, *s, [ShortStop, ReturnStop]);
            match site {
                7 => s.loft = id,
                10 => s.stop = id,
                54 => s.damper = id == 2,
                _ => {}
            }
            match id {
                1 => 2,
                2 => 3,
                _ => 1,
            }
        }
        Elbow => {
            s.elbow = landing(site, at, *s, [PublicJoint, StairJoint]);
            4 + s.elbow
        }
        Piston => {
            s.length = sliding_length(at);
            7
        }
        Felt => {
            s.felt = spot(site, KeepBox, *s).distance(at) < 21.;
            if !s.felt {
                s.choice = 0;
                s.rehearsed = false;
            }
            if s.felt { 8 } else { 9 }
        }
        ArchiveLink => {
            s.choice = landing(site, at, *s, [StreetBatten, ReturnSpring]);
            s.rehearsed = false;
            10 + s.choice
        }
        RehearsalLead => {
            s.lead = landing(site, at, *s, [ParadeSocket, WorkingSocket]);
            13 + s.lead
        }
        _ => 0,
    }
}
