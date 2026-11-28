use super::super::metal::{Metal, prop};
use super::{Bridge, HEEL, PIVOT, angle_y, xy};
use crate::core::props::Prop;

impl Bridge {
    pub(super) fn piece(&self, id: u32) -> Option<Prop> {
        if id < 4 {
            return self.stock(id);
        }
        if id < 7 {
            return self.chart(id);
        }
        self.footing(id)
    }
    fn stock(&self, id: u32) -> Option<Prop> {
        let open = !self.read;
        let bearing = match self.bearing {
            1 => xy(684., 365.),
            2 => xy(748., 373.),
            _ => xy(638., 402.),
        };
        let (cart, angle) = self.wheels();
        Some(match id {
            0 => prop(
                Metal::Counterweight,
                xy(405. - 112. * self.bank, 370.),
                0.,
                self.bank > 0.63,
                open,
            ),
            1 => prop(Metal::Trolley, cart, angle, self.banked, true),
            2 => prop(
                Metal::Chock,
                if self.chock {
                    xy(566., 397.)
                } else {
                    xy(474., 408.)
                },
                0.,
                self.chock,
                !self.joined(),
            ),
            3 => prop(
                Metal::Casting,
                bearing,
                0.,
                self.bearing != 0,
                self.bearing != 2,
            ),
            _ => return None,
        })
    }
    fn chart(&self, id: u32) -> Option<Prop> {
        let open = !self.read;
        Some(match id {
            4 => prop(
                Metal::Lever,
                xy(618., 300. + 91. * self.haul),
                0.,
                self.shade(),
                open,
            ),
            5 => prop(
                Metal::Receipt,
                if self.proof {
                    xy(715., 354.)
                } else {
                    xy(385., 340.)
                },
                0.,
                self.proof,
                open,
            ),
            6 => prop(
                Metal::Proof,
                xy(716., 350.),
                0.,
                self.read,
                self.proof && open,
            ),
            _ => return None,
        })
    }
    fn footing(&self, id: u32) -> Option<Prop> {
        Some(match id {
            7 => prop(
                Metal::Beam,
                xy(PIVOT, 397.),
                self.tilt,
                self.joined(),
                false,
            ),
            8 => prop(
                Metal::HeelLoop,
                xy(HEEL, angle_y(HEEL, self.tilt, PIVOT) - 22.),
                0.,
                self.requested,
                !self.joined(),
            ),
            9 => prop(
                Metal::FarLeaf,
                xy(709., 397.),
                self.far,
                self.joined(),
                false,
            ),
            10 => prop(
                Metal::WheelBoss,
                xy(748., 373.),
                0.,
                self.bearing == 2,
                false,
            ),
            _ => return None,
        })
    }
}
