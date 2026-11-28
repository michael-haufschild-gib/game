//! The house retains a stock score for former patrons. A completed personal
//! roll supersedes it, including the pressure recorded at each separate tooth.
use super::{HOUSE, Walks, paper};
use std::cell::Cell;

thread_local! {static HOUSE_COPY:Cell<bool>=const{Cell::new(true)};}

#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_house_copy(available: u32) {
    HOUSE_COPY.set(available == 1);
    super::reprint();
}

#[derive(Clone, Copy)]
pub(crate) struct Roll(Option<Walks>, bool);

impl Roll {
    pub(crate) fn mounted() -> Self {
        let walk = HOUSE.get();
        Self(walk.low.paired.then_some(walk), HOUSE_COPY.get())
    }

    pub(crate) fn source(self) -> u8 {
        if self.0.is_some() {
            1
        } else {
            u8::from(self.1) * 2
        }
    }

    pub(crate) fn mark(self, track: u32, i: usize) -> f32 {
        if i >= paper::TEETH {
            return 0.;
        }
        let t = phase(i);
        match (self.0, track) {
            (Some(w), 0) => paper::upper(t, w.high.recorded_swing()),
            (Some(w), 1) => w.low.mark(i),
            (None, 0) if self.1 => paper::upper(t, 0.82),
            (None, 1) if self.1 => paper::lower(t, 0.83),
            _ => 0.,
        }
    }

    pub(crate) fn peak(self, track: u32, start: usize, end: usize) -> (f32, f32) {
        let mut peak = (phase(start), 0.);
        for i in start..=end {
            let amp = self.mark(track, i);
            if amp > peak.1 {
                peak = (phase(i), amp);
            }
        }
        peak
    }
}

fn phase(i: usize) -> f32 {
    (i as f32 + 0.5) / paper::TEETH as f32
}

#[unsafe(no_mangle)]
pub extern "C" fn promptwalk_spool(track: u32, tooth: u32) -> f32 {
    Roll::mounted().mark(track, tooth as usize)
}
