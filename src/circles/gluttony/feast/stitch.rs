//! Material-space contacts on the same NW–SE triangulation as the projector.
use super::{COLS, COUNT, V};
use crate::physics::drapery::mesh::Node;

#[derive(Clone, Copy)]
pub(super) struct Stitch {
    nodes: [usize; 3],
    weights: [f32; 3],
}
impl Stitch {
    pub(super) fn from_uv(u: f32, v: f32) -> Self {
        let tail = (COLS - 1) as f32;
        let (x, y) = (u * tail, v * tail);
        let (col, row) = (x.floor() as usize, y.floor() as usize);
        let (dx, dy) = (x - col as f32, y - row as f32);
        let a = row * COLS + col;
        if dx >= dy {
            Self {
                nodes: [a, a + 1, a + COLS + 1],
                weights: [1.0 - dx, dx - dy, dy],
            }
        } else {
            Self {
                nodes: [a, a + COLS, a + COLS + 1],
                weights: [1.0 - dy, dy - dx, dx],
            }
        }
    }
    fn corrections(self, points: [V; 3], target: V) -> [V; 3] {
        let mut at = V::default();
        let mut squares = 0.0;
        for (p, w) in points.into_iter().zip(self.weights) {
            at = at + p * w;
            squares += w * w;
        }
        self.weights.map(|w| (target - at) * (w / squares))
    }
    pub(super) fn sew(self, nodes: &mut [Node], target: V, strength: f32) {
        let shift = self.corrections(self.nodes.map(|id| nodes[id].at), target);
        for (id, dv) in self.nodes.into_iter().zip(shift) {
            nodes[id].at = nodes[id].at + dv * strength;
        }
    }
    pub(super) fn register(self, points: &mut [V; COUNT], target: V) {
        let shift = self.corrections(self.nodes.map(|id| points[id]), target);
        for (id, dv) in self.nodes.into_iter().zip(shift) {
            points[id] = points[id] + dv;
        }
    }
}
