use crate::core::props::Point;

pub(super) const HOME: u8 = 0;
pub(super) const ROLL: u8 = 1;
pub(super) const DRAWER: u8 = 2;
pub(super) const REJECT: u8 = 3;
pub(super) const RETURN: u8 = 4;
pub(super) const JAM: u8 = 5;
pub(super) const PAID: u8 = 6;
const HEEL: f32 = 88.;
const FORK: f32 = 112.;
const THROAT: f32 = 235.;
pub(super) const RETURN_SPAN: f32 = 319.;
pub(super) const FEED: Point = Point::new(738., 369.);
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Piece {
    pub(super) state: u8,
    pub(super) s: f32,
    pub(super) speed: f32,
    pub(super) route: u8,
    pub(super) wood: u8,
}
impl Piece {
    pub(super) const fn home() -> Self {
        Self {
            state: HOME,
            s: 0.,
            speed: 0.,
            route: 0,
            wood: 0,
        }
    }
    pub(super) fn send(&mut self) {
        *self = Self {
            state: ROLL,
            speed: 51.,
            ..Self::home()
        };
    }
    pub(super) fn running(self) -> bool {
        matches!(self.state, ROLL | RETURN | JAM)
    }
    pub(super) fn end(self) -> f32 {
        if self.route == 2 { 257. } else { 287. }
    }
    pub(super) fn location(self, i: usize) -> Point {
        if self.state == HOME {
            return [Point::new(691., 382.), Point::new(671., 399.)][i];
        }
        let x = FEED.x + self.s;
        if self.state == RETURN {
            let f = (self.s / RETURN_SPAN).clamp(0., 1.);
            return Point::new(
                x,
                FEED.y - 3. + 15. * f - 12. * (f * std::f32::consts::PI).sin(),
            );
        }
        let flank = if self.route == 2 { 0.172 } else { 0.106 };
        let y = FEED.y + 0.17 * self.s.min(FORK) + flank * (self.s - FORK).max(0.);
        Point::new(x, y)
    }
}
#[derive(Clone, Copy)]
pub(super) struct Tongue {
    pub(super) dip: f32,
    pub(super) velocity: f32,
}
impl Tongue {
    pub(super) const fn new() -> Self {
        Self {
            dip: 0.,
            velocity: 0.,
        }
    }
    fn drive(&mut self, mass: f32, dt: f32) {
        self.velocity += (61. * mass - 70. * self.dip - 9.5 * self.velocity) * dt;
        self.dip = (self.dip + self.velocity * dt).clamp(0., 1.);
    }
}
#[derive(Clone, Copy, Default)]
pub(super) struct Knock {
    pub(super) voice: u8,
    pub(super) force: f32,
    pub(super) at: f32,
}
impl Piece {
    pub(super) fn roll(&mut self, i: usize, t: &mut Tongue, pad: u8, dt: f32) -> Knock {
        if self.state == RETURN {
            self.s = (self.s - 119. * dt).max(0.);
            if self.s == 0. {
                self.send();
            }
            return Knock::default();
        }
        if self.state == JAM && pad != 3 {
            self.state = ROLL;
            self.speed = 18.;
        }
        if self.state != ROLL {
            return Knock::default();
        }
        let mass = if i == 0 { 1. } else { 0.27 };
        let old = self.s;
        self.speed += (31. - 0.08 * self.speed) * dt;
        self.s += self.speed * dt;
        if (HEEL..FORK).contains(&self.s) {
            t.drive(mass, dt);
        }
        if old < HEEL && self.s >= HEEL {
            self.wood = if pad == 1 { 2 } else { 1 };
            return Knock {
                voice: 1,
                force: self.speed / 118. * mass.sqrt() * if pad == 1 { 0.09 } else { 1. },
                at: 978.,
            };
        }
        if self.route == 0 && self.s >= FORK {
            self.route = if t.dip > 0.38 { 1 } else { 2 };
        }
        if old < THROAT && self.s >= THROAT && pad == 3 {
            self.s = THROAT;
            self.state = JAM;
            self.speed = 0.;
        }
        if self.s >= self.end() {
            return self.land(mass, pad);
        }
        Knock::default()
    }
    fn land(&mut self, mass: f32, pad: u8) -> Knock {
        self.s = self.end();
        self.state = if self.route == 1 { DRAWER } else { REJECT };
        let lined = if self.state == DRAWER && pad == 2 {
            0.09
        } else {
            1.
        };
        let sound = Knock {
            voice: if self.state == DRAWER { 2 } else { 3 },
            force: (self.speed / 128. * mass.sqrt() * lined).min(1.),
            at: FEED.x + self.s,
        };
        self.speed = 0.;
        sound
    }
    pub(super) fn loads(self) -> bool {
        self.state == ROLL && (HEEL..FORK).contains(&self.s)
    }
}
impl Tongue {
    pub(super) fn rest(&mut self, dt: f32) {
        self.drive(0., dt);
    }
}
