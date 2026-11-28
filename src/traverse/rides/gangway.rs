use super::Deck;
use crate::windwalk::mechanics;
use crate::windwalk::returning;

pub(super) fn chair() -> Option<Deck> {
    Some(Deck {
        scene: 13,
        x: returning::car()?,
        y: returning::FLOOR,
        half: returning::HALF,
        slope: 0.,
        underway: false,
    })
}

pub(super) fn at(x: f32) -> Option<Deck> {
    let [left, near, right, far] = mechanics::deck(x)?;
    Some(Deck {
        scene: 10,
        x: (left + right) * 0.5,
        y: (near + far) * 0.5,
        half: (right - left) * 0.5,
        slope: (far - near) / (right - left),
        underway: false,
    })
}
