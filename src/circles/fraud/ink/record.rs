use super::{Ink, Leaf, felt, flag, p};
use crate::core::checkpoint::{slot, unit};

/// The first peg could only be secured after comparing both spares. Its
/// receipt survives later damage. In the next edition either order was
/// possible, so only an earned reading proves that both bands were seen.
pub(crate) fn migrate(mut old: Vec<f32>) -> Option<Vec<f32>> {
    let pinned = flag(*old.get(6)?)?;
    let read = flag(*old.get(7)?)?;
    let witnessed = match old.len() {
        8 => {
            let pin = f32::from(pinned);
            old.extend([pin, 1., 0., pin, 0.]);
            pinned
        }
        13 => {
            if read && !(old[2] > 0.72 && old[3] > 0.72 && old[4] == 0. && old[5] == 0.) {
                return None;
            }
            read
        }
        _ => return None,
    };
    let at = if flag(old[10])? { felt::SEAM } else { felt::LIP };
    old.extend([if witnessed { 3. } else { 0. }, at.x, at.y]);
    Some(old)
}

fn trial(tip: f32, rise: f32, spoiled: bool) -> bool {
    (323. ..=406.).contains(&tip) && unit(rise)
        && if spoiled { tip >= 334. && rise == 0. } else { tip <= 389. }
}

impl Ink {
    pub(super) fn record(&self) -> [f32; 16] {
        let l = &self.leaf;
        [self.tip[0], self.tip[1], self.rise[0], self.rise[1],
            self.spoiled[0].into(), self.spoiled[1].into(), l.pinned.into(), self.read.into(),
            l.wet, l.pad_water, l.fed().into(), l.peel, l.tent, f32::from(self.seen), l.pad.x, l.pad.y]
    }

    pub(super) fn from_record(data: [f32; 16]) -> Option<Self> {
        let [a,b,u,v,sa,sb,pin,end,wet,pad_water,feed,peel,tent,witness,x,y] = data;
        let seen = slot(witness, 3)?;
        let read = flag(end)?;
        let spoiled = [flag(sa)?, flag(sb)?];
        let leaf = Leaf { wet, pad_water, pad: p(x,y), pinned: flag(pin)?, peel, tent };
        if !trial(a,u,spoiled[0]) || !trial(b,v,spoiled[1]) { return None; }
        if ![wet, pad_water, peel, tent].into_iter().all(unit) || peel + tent > 1.000_001 {
            return None;
        }
        if !felt::supported(leaf.pad) || leaf.fed() != flag(feed)? { return None; }
        if leaf.pinned && (peel != 1. || tent != 0.) { return None; }
        if read && (!leaf.pinned || seen != 3) { return None; }
        Some(Self { tip: [a,b], rise: [u,v], spoiled, leaf, read, seen, grip: None, original_front: None })
    }
}
