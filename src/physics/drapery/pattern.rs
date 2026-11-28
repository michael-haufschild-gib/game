//! Each hanging piece has a stable tack position in its own stage coordinates.
use super::vector::V;

#[repr(u8)]
#[derive(Clone, Copy, PartialEq)]
pub(super) enum Material {
    Hemp,
    Sleeve,
    Banner,
    Gauze,
    Proof,
}
use Material::{Banner as B, Gauze as G, Hemp as H, Proof as P, Sleeve as S};

const CUTS: [[Material; 7]; 9] = [
    [S, G, H, P, H, G, S],
    [G, S, G, B, H, S, H],
    [S, H, P, S, B, H, S],
    [B, H, P, B, H, S, P],
    [H, B, H, S, G, H, S],
    [B, G, P, S, P, H, B],
    [H, S, G, B, H, H, S],
    [P, S, P, P, G, H, P],
    [H, G, S, P, H, G, S],
];
const TACKS: [[(i16, i16); 7]; 9] = [
    [
        (284, 298),
        (704, 289),
        (399, 285),
        (342, 290),
        (455, 286),
        (692, 282),
        (679, 290),
    ],
    [
        (484, 280),
        (432, 294),
        (589, 277),
        (492, 278),
        (663, 275),
        (312, 290),
        (691, 279),
    ],
    [
        (301, 287),
        (621, 273),
        (702, 295),
        (447, 292),
        (655, 277),
        (335, 281),
        (693, 290),
    ],
    [
        (728, 278),
        (405, 278),
        // The subscription list hangs beside the clerk, apart from the
        // smaller wage receipt in the cabinet across the weighhouse.
        (276, 268),
        (293, 275),
        (467, 277),
        (720, 292),
        (313, 292),
    ],
    [
        (456, 276),
        (708, 280),
        (599, 280),
        (364, 294),
        (685, 271),
        (593, 278),
        (310, 290),
    ],
    [
        (297, 278),
        (726, 274),
        (405, 288),
        (665, 294),
        (358, 290),
        (555, 272),
        (721, 275),
    ],
    [
        (606, 275),
        (382, 292),
        (685, 277),
        (361, 278),
        (641, 275),
        (621, 274),
        (740, 290),
    ],
    [
        (344, 292),
        (465, 295),
        (655, 283),
        (569, 290),
        (432, 274),
        (687, 279),
        (303, 290),
    ],
    [
        (646, 280),
        (310, 285),
        (689, 292),
        (365, 293),
        (593, 277),
        (691, 278),
        (303, 293),
    ],
];
const WIND: [f32; 9] = [11., 108., -23., 7., 46., -13., 34., -31., 5.];
#[derive(Clone, Copy)]
pub(super) struct Pattern {
    pub(super) material: Material,
    pub(super) anchor: V,
    pub(super) cols: usize,
    pub(super) rows: usize,
    pub(super) width: f32,
    pub(super) length: f32,
    pub(super) wind: f32,
    pub(super) phase: f32,
}
impl Pattern {
    pub(super) fn at(scene: usize) -> Option<Self> {
        if scene > 63 {
            return None;
        }
        let circle = (scene / 7).min(8);
        let room = scene % 7;
        let (material, (x, y)) = if scene == 63 {
            (P, (727, 291))
        } else {
            (CUTS[circle][room], TACKS[circle][room])
        };
        let (cols, rows, width, length) = match material {
            H => (1, 10, 0., 102.),
            S => (3, 7, 23., 78.),
            B => (4, 6, 42., 96.),
            G => (4, 6, 37., 87.),
            P => (3, 6, 26., 74.),
        };
        Some(Self {
            material,
            anchor: V::new(f32::from(x), f32::from(y)),
            cols,
            rows,
            width,
            length,
            wind: if scene == 63 { 0.0 } else { WIND[circle] },
            phase: (scene as f32 * 1.71) % 6.27,
        })
    }
    pub(super) fn sample(self, i: usize) -> V {
        let row = i / self.cols;
        let col = i % self.cols;
        let v = row as f32 / (self.rows - 1) as f32;
        let u = if self.cols > 1 {
            col as f32 / (self.cols - 1) as f32 - 0.5
        } else {
            0.
        };
        let (w, curve, hem) = match self.material {
            S => (
                0.32 + 0.67 * (1. - (2. * v - 0.7).abs() * 0.57),
                3.8 * (v * 3.).sin(),
                1.4 * u,
            ),
            B => (1. + 0.10 * v, 2.2 * v, -4. * u.abs() * v),
            G => (
                0.81 + 0.19 * v,
                -3. * (v * std::f32::consts::PI).sin(),
                4. * u * v,
            ),
            P => (0.78 + 0.19 * v, 1.6 * v, 2.2 * u * v),
            H => (0., 2.7 * v * v, 0.),
        };
        self.anchor + V::new(self.width * u * w + curve, self.length * v + hem)
    }
    pub(super) fn pinned(self, i: usize) -> bool {
        if i >= self.cols {
            return false;
        }
        match self.material {
            H => true,
            S | P => i == self.cols / 2,
            _ => i == 0 || i == self.cols - 1,
        }
    }
}
