//! Coordinates on the miniature stage at the old working mark. Normalised
//! depth is one at its opening. The nearer frame cuts off part of each hand.
pub(super) const OLD: f32 = 838.;
pub(super) const SECOND: f32 = 866.;
pub(super) const REST: f32 = 22.;
pub(super) const POST: (f32, f32) = (53., 77.);
pub(super) fn projected(mark: f32, depth: f32, eye: f32) -> f32 {
    mark + (eye - OLD).clamp(-12., 39.) * (1. - 1. / depth)
}
pub(super) fn hand(index: u32, eye: f32) -> f32 {
    let (mark, depth) = if index == 0 { (59., 4.) } else { (65., 3.5) };
    projected(mark, depth, eye)
}
pub(super) fn visible(eye: f32) -> u8 {
    [0, 1]
        .into_iter()
        .map(|i| {
            let at = hand(i, eye);
            u8::from(at < POST.0 - 1. || at > POST.1 + 1.)
        })
        .sum()
}
