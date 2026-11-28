//! Each leaf behaves as a simply supported strip. For a point load its
//! bending moment peaks under the load and vanishes over either timber foot.
pub(super) const POSTS: [f32; 4] = [700., 758., 870., 898.];
pub(super) const DECK: f32 = 423.;
pub(super) const ORIGIN: f32 = 59. * 960.;
pub(super) const CENTRE: f32 = 814.;

#[derive(Clone, Copy, Default)]
pub(super) struct Sheets {
    pub(super) bend: [f32; 3],
    pub(super) stress: [f32; 3],
    pub(super) broken: bool,
    pub(super) peaks: [f32; 3],
}

pub(super) fn leaf(x: f32) -> Option<(usize, f32)> {
    let index = POSTS
        .windows(2)
        .position(|span| x >= span[0] && x < span[1])?;
    Some((
        index,
        (x - POSTS[index]) / (POSTS[index + 1] - POSTS[index]),
    ))
}

impl Sheets {
    pub(super) fn load(&mut self, contacts: [(f32, f32); 3]) {
        self.stress = [0.; 3];
        self.peaks = [729., 814., 884.];
        let loads = contacts.map(|(x, weight)| leaf(x).map(|(index, t)| (index, t, weight)));
        for &(index, cut, _) in loads.iter().flatten() {
            let moment = loads
                .iter()
                .flatten()
                .filter(|p| p.0 == index)
                .map(|&(_, t, force)| 4. * force * cut.min(t) * (1. - cut.max(t)))
                .sum::<f32>();
            if moment > self.stress[index] {
                self.stress[index] = moment;
                self.peaks[index] = POSTS[index] + cut * (POSTS[index + 1] - POSTS[index]);
            }
        }
    }
    pub(super) fn advance(&mut self, dt: f32, board: bool) -> bool {
        let was = self.broken;
        if self.stress[1] > 1.54 && !board {
            self.broken = true;
        }
        for (i, sag) in self.bend.iter_mut().enumerate() {
            let length = [6.5, 11.8, 5.8][i];
            let target = if board && i == 1 {
                self.stress[i] * 1.35
            } else {
                self.stress[i] * length
            };
            *sag += (target - *sag) * (dt * 12.).min(1.);
        }
        self.broken && !was
    }
    pub(super) fn height(self, index: usize, t: f32, board: bool) -> f32 {
        let centre = 1. - (2. * t - 1.).abs();
        if index == 1 && self.broken && !board {
            return 467. + (12. + self.bend[index] * 0.22) * centre;
        }
        DECK + self.bend[index] * centre
    }
    pub(super) fn floor(self, x: f32, board: bool) -> f32 {
        leaf(x).map_or(DECK, |(i, t)| self.height(i, t, board))
    }
    pub(super) fn segment(self, left: f32, right: f32, board: bool) -> Option<(f32, f32)> {
        let (i, _) = leaf((left + right) * 0.5)?;
        let width = POSTS[i + 1] - POSTS[i];
        Some((
            self.height(i, (left - POSTS[i]) / width, board),
            self.height(i, (right - POSTS[i]) / width, board),
        ))
    }
}
