//! Warp, weft, shear and second-neighbour bending distances.
//! Projection follows Müller et al., "Position Based Dynamics" (2007).
use super::{
    pattern::{Material, Pattern},
    vector::V,
};

pub(super) struct Node {
    pub(super) at: V,
    pub(super) previous: V,
    pub(super) rest: V,
    pinned: bool,
}

impl Node {
    pub(super) const fn placed(rest: V, pinned: bool) -> Self {
        Self {
            at: rest,
            previous: rest,
            rest,
            pinned,
        }
    }
    pub(super) fn build(pattern: Pattern) -> Vec<Self> {
        (0..pattern.cols * pattern.rows)
            .map(|i| Self::placed(pattern.sample(i), pattern.pinned(i)))
            .collect()
    }
    pub(super) fn mobile(&self) -> bool {
        !self.pinned
    }
}

pub(super) struct Seam {
    a: usize,
    b: usize,
    length: f32,
    stiffness: f32,
}

impl Seam {
    pub(super) fn weave(pattern: Pattern, nodes: &[Node]) -> Vec<Self> {
        let shear = match pattern.material {
            Material::Gauze => 0.007,
            Material::Sleeve | Material::Banner => 0.085,
            _ => 0.54,
        };
        Self::rectangle(pattern.cols, nodes, shear)
    }
    pub(super) fn rectangle(cols: usize, nodes: &[Node], shear: f32) -> Vec<Self> {
        let mut seams = Vec::with_capacity(nodes.len() * 5);
        for i in 0..nodes.len() {
            for (dx, dy, k) in [
                (1, 0, 1.0),
                (0, 1, 1.0),
                (1, 1, shear),
                (-1, 1, shear),
                (2, 0, 0.24),
                (0, 2, 0.38),
            ] {
                seams.extend(Self::thread(cols, nodes, i, (dx, dy), k));
            }
        }
        seams
    }

    fn thread(
        cols: usize,
        nodes: &[Node],
        a: usize,
        (dx, dy): (isize, usize),
        stiffness: f32,
    ) -> Option<Self> {
        let x = (a % cols).checked_add_signed(dx)?;
        let y = a / cols + dy;
        if x >= cols || y * cols >= nodes.len() {
            return None;
        }
        let b = y * cols + x;
        let length = (nodes[b].rest - nodes[a].rest).square().sqrt();
        Some(Self {
            a,
            b,
            length,
            stiffness,
        })
    }

    pub(super) fn project(&self, nodes: &mut [Node]) {
        let edge = nodes[self.b].at - nodes[self.a].at;
        let span = edge.square().sqrt();
        let free = u8::from(nodes[self.a].mobile()) + u8::from(nodes[self.b].mobile());
        if free == 0 || span < 0.0001 {
            return;
        }
        let shift = edge * ((1.0 - self.length / span) * self.stiffness / f32::from(free));
        if nodes[self.a].mobile() {
            nodes[self.a].at = nodes[self.a].at + shift;
        }
        if nodes[self.b].mobile() {
            nodes[self.b].at = nodes[self.b].at - shift;
        }
    }

    /// Wet threads share tension according to their carried mass. The added
    /// length is the small amount a loaded vertical pleat can straighten.
    pub(super) fn loaded(&self, nodes: &mut [Node], mass_inv: &[f32], wet: &[f32]) {
        let (a, b) = (self.a, self.b);
        let total = mass_inv[a] + mass_inv[b];
        if total == 0.0 {
            return;
        }
        let edge = nodes[b].at - nodes[a].at;
        let span = edge.square().sqrt();
        if span < 0.0001 {
            return;
        }
        let vertical = (nodes[b].rest.y - nodes[a].rest.y).abs();
        let length = self.length + 0.035 * vertical * (wet[a] + wet[b]);
        let correction = edge * ((1.0 - length / span) * self.stiffness / total);
        nodes[a].at = nodes[a].at + correction * mass_inv[a];
        nodes[b].at = nodes[b].at - correction * mass_inv[b];
    }
}
