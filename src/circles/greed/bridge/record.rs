use super::super::metal::flag;
use super::Bridge;
use crate::core::checkpoint::{slot, unit};

impl Bridge {
    pub(super) fn record(&self) -> [f32; 12] {
        [
            self.bank,
            self.cart,
            f32::from(self.chock),
            f32::from(self.bearing),
            self.haul,
            self.tilt,
            f32::from(self.proof),
            f32::from(self.read),
            self.far,
            f32::from(self.requested),
            f32::from(self.pin),
            f32::from(self.banked),
        ]
    }
    pub(super) fn from_record(
        [
            bank,
            cart,
            ch,
            bearing,
            haul,
            tilt,
            pr,
            r,
            far,
            ask,
            pin,
            banked,
        ]: [f32; 12],
    ) -> Option<Self> {
        let m = Self {
            bank,
            cart,
            chock: flag(ch)?,
            bearing: slot(bearing, 2)?,
            haul,
            tilt,
            far,
            proof: flag(pr)?,
            read: flag(r)?,
            requested: flag(ask)?,
            pin: flag(pin)?,
            banked: flag(banked)?,
            pushing: false,
        };
        let angles = (-0.25..=0.32).contains(&tilt) && (-0.31..=0.15).contains(&far);
        let travel = (354.0..=731.).contains(&cart) && (m.pin || cart <= 584.);
        let proof = (!m.read || m.proof) && (!m.proof || (m.pin && m.banked && m.stripe()));
        let lock = (!m.banked || m.pin) && (m.bearing != 2 || m.banked);
        (unit(bank) && unit(haul) && angles && travel && proof && lock).then_some(m)
    }
}

pub(crate) fn migrate_bridge(data: &[f32]) -> Option<[f32; 12]> {
    let &[bank, cart, ch, br, haul, tilt, pr, r] = data else {
        return None;
    };
    let proved = flag(pr)?;
    let read = flag(r)?;
    let stable = flag(ch)? && flag(br)? && bank * 1.9 - (0.48 + cart * 1.27) > -0.16;
    if !unit(cart) || (read && !(stable && proved && (haul - 0.62).abs() < 0.105)) {
        return None;
    }
    let pin = proved && stable && (haul - 0.62).abs() < 0.105;
    let x = if pin { 720. } else { 354. + 230. * cart };
    Some([
        bank,
        x,
        ch,
        br,
        haul,
        tilt,
        f32::from(pin),
        r,
        if pin { 0. } else { -0.2 },
        0.,
        f32::from(pin),
        f32::from(pin),
    ])
}
