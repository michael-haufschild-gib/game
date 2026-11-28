//! Keep the visible side of the print open during a sudden pull. A free
//! hem can swing and shear, but its projected triangles cannot turn inside out.
use super::{COLS, COUNT, V};
use crate::physics::drapery::mesh::Node;

const fn normal(v: V) -> V {
    V::new(v.y, -v.x)
}
fn turn(a: V, b: V, c: V) -> f32 {
    (b - a).dot(normal(c - a))
}
fn spread(ids: [usize; 3], nodes: &mut [Node; COUNT], inverse: &[f32; COUNT]) {
    let [a, b, c] = ids.map(|i| nodes[i].at);
    let [pa, pb, pc] = ids.map(|i| nodes[i].rest);
    let missing = 0.20 * turn(pa, pb, pc) - turn(a, b, c);
    if missing <= 0.0 {
        return;
    }
    let gradients = [normal(b - c), normal(c - a), normal(a - b)];
    let masses = ids.map(|i| inverse[i]);
    let sum = gradients
        .iter()
        .zip(masses)
        .map(|(g, w)| g.square() * w)
        .sum::<f32>();
    if sum < 0.0001 {
        return;
    }
    for ((i, g), w) in ids.into_iter().zip(gradients).zip(masses) {
        nodes[i].at = nodes[i].at + g * (missing * w / sum);
    }
}
pub(super) fn open_faces(nodes: &mut [Node; COUNT], inverse: &[f32; COUNT]) {
    for row in 1..COLS - 1 {
        for col in 0..COLS - 1 {
            let i = row * COLS + col;
            spread([i, i + 1, i + COLS + 1], nodes, inverse);
            spread([i, i + COLS + 1, i + COLS], nodes, inverse);
        }
    }
}
