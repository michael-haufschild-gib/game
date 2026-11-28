use super::super::metal::flag;
use super::{Balance, Roller};
use crate::core::checkpoint::unit;

impl Balance {
    pub(super) fn record(&self) -> [f32; 12] {
        [
            self.left, self.right, self.tare, self.box_on.into(), self.bowls_on.into(),
            self.zeroed.into(), self.tilt, self.read.into(), self.roller.travel, self.roller.speed,
            self.velocity, self.compared.into(),
        ]
    }

    pub(super) fn from_record(data: [f32; 12]) -> Option<Self> {
        let [left, right, tare, chest, bowls, zeroed, tilt, read, travel, speed, velocity, compared] =
            data;
        let b = Self {
            left,
            right,
            tare,
            tilt,
            velocity,
            box_on: flag(chest)?,
            bowls_on: flag(bowls)?,
            zeroed: flag(zeroed)?,
            read: flag(read)?,
            compared: flag(compared)?,
            roller: Roller::read(travel, speed)?,
            adjusting: false,
        };
        let range = unit(left) && unit(right) && unit(tare)
            && (-0.34..=0.34).contains(&tilt) && (-4.0..=4.0).contains(&velocity);
        let history = (!b.compared || b.zeroed) && (!b.read || (b.compared && b.box_on));
        (range && history).then_some(b)
    }
}

pub(crate) fn migrate_balance(mut data: Vec<f32>) -> Option<Vec<f32>> {
    if data.len() == 8 {
        data.extend([0.; 3]);
    }
    let [_, _, _, chest, bowls, zeroed, _, read, _, _, _] = data[..] else {
        return None;
    };
    // Old records certified both attached objects at the moment of reading.
    // The beam could then settle elsewhere before the player left the room.
    if flag(read)? && !(flag(chest)? && flag(bowls)? && flag(zeroed)?) {
        return None;
    }
    data.push(read);
    Some(data)
}
