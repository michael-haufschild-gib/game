use super::Drum;
use crate::circles::lust::side::promptwalk::spool::Roll;

impl Drum {
    pub(super) fn offset(&self) -> f32 {
        (self.index - 0.57) * 0.48
    }

    fn below(&self, tooth: f32) -> f32 {
        (if self.forward { tooth } else { 1. - tooth }) + self.offset()
    }

    pub(super) fn point(&self, event: u32) -> (f32, f32) {
        let roll = Roll::mounted();
        let (track, low, high) = match event {
            0 => (0, 18, 20), // shared hammer, upper membrane
            1 => (1, 18, 20), // shared hammer, lower membrane
            2 => (1, 25, 30), // first motion of the quill
            3 => (1, 31, 36), // second motion of the quill
            _ => (0, 5, 9),   // fold of the upper page
        };
        let (t, strength) = roll.peak(track, low, high);
        (if track == 1 { self.below(t) } else { t }, strength)
    }

    pub(super) fn registered(&self) -> bool {
        if !self.mounted {
            return false;
        }
        let (top, loudness) = self.point(0);
        let (bottom, _) = self.point(1);
        loudness > 0.4 && (top - bottom).abs() < 0.025
    }

    pub(super) fn evidence(&self) -> bool {
        if self.portion < 1. || self.blocked != 1 || !self.registered() {
            return false;
        }
        let (hammer, _) = self.point(0);
        let (first, a) = self.point(2);
        let (second, b) = self.point(3);
        first > hammer && second > first && a > 0.44 && b > 0.32
    }

    pub(super) fn cue(&self, event: u32) -> f32 {
        let (t, strength) = self.point(event);
        let obstructed = self.blocked == if matches!(event, 0 | 4) { 1 } else { 2 };
        if obstructed || strength <= 0. { -1. } else { t }
    }

    pub(super) fn accepted_checkpoint(&self) -> bool {
        self.portion == 1.
            && self.mounted
            && self.blocked == 1
            && self.forward
            && self.offset().abs() < 0.025
    }
}
