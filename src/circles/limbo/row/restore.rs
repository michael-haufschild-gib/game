use super::{Float, Grip, Row, Travel};
use crate::core::checkpoint::{slot, unit};

impl Row {
    pub(crate) fn restore(data: [f32; 9]) -> Option<Self> {
        let [bench, arm, mark, tied, feed, water, bridge, jam, done] = data;
        let arm = slot(arm, 2)?;
        if !(290.0..=706.0).contains(&bench)
            || ![mark, tied, jam, done]
                .into_iter()
                .all(crate::core::checkpoint::bit)
        {
            return None;
        }
        if ![feed, water, bridge].into_iter().all(unit) || (tied == 1.0 && mark != 1.0) {
            return None;
        }
        let state = Self {
            bench,
            arm,
            marked: mark == 1.0,
            tied: tied == 1.0,
            feed,
            water,
            float: Float::resting(water),
            bridge: Travel::at(bridge),
            jam: jam == 1.0,
            pin_loaded: false,
            read: done == 1.0,
            grip: Grip::default(),
        };
        (!state.read || state.ready()).then_some(state)
    }
}
