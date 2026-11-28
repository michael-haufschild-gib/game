pub(crate) mod forces;
mod pieces;
mod record;
use super::metal::{frac, near, xy};
use crate::core::machine::{Handle, Work};
use crate::core::props::{Point, Prop};
use forces::{EAST, HEEL, JOINT, PIVOT, angle_y};
pub(crate) use record::migrate_bridge;

#[derive(Clone)]
pub(super) struct Bridge {
    bank: f32,
    cart: f32,
    chock: bool,
    bearing: u8,
    haul: f32,
    tilt: f32,
    far: f32,
    requested: bool,
    pin: bool,
    banked: bool,
    proof: bool,
    read: bool,
    pushing: bool,
}
impl Default for Bridge {
    fn default() -> Self {
        Self {
            bank: 0.,
            cart: 354.,
            chock: false,
            bearing: 0,
            haul: 0.,
            tilt: 0.,
            far: -0.2,
            requested: false,
            pin: false,
            banked: false,
            proof: false,
            read: false,
            pushing: false,
        }
    }
}
impl Bridge {
    fn joined(&self) -> bool {
        self.pin || crate::physics::traverse::bridge_history()
    }
    fn body_on_heel(&self) -> bool {
        self.requested
            && crate::physics::traverse::bridge_bodies()[1].is_some_and(|x| (x - HEEL).abs() < 11.)
    }
    fn counterposed(&self) -> bool {
        self.bearing == 1 || self.body_on_heel()
    }
    fn stripe(&self) -> bool {
        (self.haul - 0.62).abs() < 0.105
    }
    fn shade(&self) -> bool {
        self.joined() && self.stripe()
    }
    fn rail_y(&self, x: f32) -> f32 {
        if x < JOINT {
            return angle_y(x, self.tilt, PIVOT);
        }
        if x <= EAST {
            return angle_y(x, self.far, EAST);
        }
        crate::physics::traverse::working_floor(27, x)
    }
    fn wheels(&self) -> (Point, f32) {
        let left = self.rail_y(self.cart - 20.);
        let right = self.rail_y(self.cart + 20.);
        (
            xy(self.cart, (left + right) * 0.5 - 12.),
            (right - left).atan2(40.),
        )
    }
    fn can_pin(&self) -> bool {
        self.chock
            && self.counterposed()
            && self.stripe()
            && (angle_y(JOINT, self.tilt, PIVOT) - angle_y(JOINT, self.far, EAST)).abs() < 6.
    }
    fn push(&mut self, x: f32) {
        let lip = if self.joined() { 731. } else { JOINT };
        self.cart = x.clamp(354., lip);
        if self.cart > JOINT {
            self.pin = true;
        }
        if self.cart > 706. && self.joined() {
            self.pin = true;
            self.banked = true;
        }
    }
    fn lower(&mut self, y: f32) {
        if !(self.joined() || self.chock && self.counterposed()) {
            return;
        }
        self.haul = frac(y, 300., 391.);
        if !self.stripe() {
            self.proof = false;
        }
        if self.can_pin() {
            self.pin = true;
        }
    }
    fn carry_bearing(&mut self, at: Point) {
        if near(at, 748., 373., 23.) && self.banked {
            self.bearing = 2;
        } else if near(at, 684., 365., 26.) {
            self.bearing = 1;
        } else {
            self.bearing = 0;
        }
    }
}
impl Work<12> for Bridge {
    const COUNT: u32 = 11;
    fn item(&self, id: u32) -> Option<Prop> {
        self.piece(id)
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 1 | 4 => Handle::Rail,
            2 | 3 | 5 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        self.pushing = id == 1;
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            0 => self.bank = frac(405. - at.x, 0., 112.),
            1 => self.push(at.x),
            4 => self.lower(at.y),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        self.pushing = false;
        match id {
            2 => self.chock = self.cart > 544. && self.bank > 0.63 && near(at, 566., 397., 32.),
            3 => self.carry_bearing(at),
            5 => self.proof = self.shade() && self.banked && near(at, 716., 350., 22.),
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 6 && self.proof {
            self.read = true;
        }
        if id == 8 && !self.joined() {
            self.requested = !self.requested;
        }
    }
    fn advance(&mut self, dt: f32) {
        let [near, far] = forces::loads(
            self.cart,
            self.bank,
            crate::physics::traverse::bridge_bodies(),
        );
        let (left, right) = if self.joined() {
            (
                (near / 850_000.).clamp(-0.019, 0.019),
                (far / 650_000.).clamp(-0.022, 0.008),
            )
        } else {
            let left = (near / 65_000.).clamp(-0.13, 0.19);
            let right = if self.counterposed() && self.chock {
                (-left.tan() * (JOINT - PIVOT) / (EAST - JOINT) + far / 1_200_000.).atan()
            } else {
                (-0.17 + far / 125_000.).clamp(-0.30, 0.07)
            };
            (left, right)
        };
        forces::settle(&mut self.tilt, left, dt);
        forces::settle(&mut self.far, right, dt);
        if self.can_pin() {
            self.pin = true;
        }
        if !self.pushing && !self.chock && self.cart > 358. && self.tilt > 0.046 {
            // The return line lifts a rolling load back off the unpinned nose.
            self.cart = (self.cart - dt * self.tilt * 220.).max(354.);
        }
    }
    fn meter(&self, field: u32) -> f32 {
        match field {
            0 => frac(self.cart, 354., 731.),
            2 => self.haul,
            3 => f32::from(self.read),
            4 => self.tilt,
            5 => self.far,
            7 => f32::from(self.joined()),
            8 => f32::from(self.shade()),
            9 => f32::from(self.banked),
            10 => f32::from(self.requested && !self.joined()),
            11 => f32::from(self.body_on_heel()),
            12 => f32::from(self.bearing),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 12] {
        self.record()
    }
    fn read(data: [f32; 12]) -> Option<Self> {
        Self::from_record(data)
    }
}
