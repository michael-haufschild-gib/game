/// Translate a row-major grid by whole cells, preserving all overlapping samples.
/// Newly visible water is calm until a wave or an impact reaches it.
pub(super) fn translate(grid: &mut [f32], stride: usize, cells: isize) {
    let amount = cells.unsigned_abs().min(stride);
    for row in grid.chunks_exact_mut(stride) {
        if cells > 0 {
            row.copy_within(amount.., 0);
            row[stride - amount..].fill(0.0);
        } else {
            row.copy_within(..stride - amount, amount);
            row[..amount].fill(0.0);
        }
    }
}
