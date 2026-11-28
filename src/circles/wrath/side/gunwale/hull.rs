use crate::core::props::Point;

pub(super) const SEAM: f32 = 33. * 960.;
pub(super) const STROKE: f32 = 1.45;

#[derive(Clone, Copy)]
pub(super) struct Hull {
    pub(super) braced: bool,
    pub(super) seen: bool,
    pub(super) route: u8,
    pub(super) walking: f32,
    pub(super) after: f32,
    pub(super) water: f32,
    pub(super) slide: f32,
    pub(super) speed: f32,
    pub(super) heel: f32,
    pub(super) angular: f32,
    pub(super) wake: f32,
    pub(super) stroke: f32,
    pub(super) count: u8,
    pub(super) head: f32,
    pub(super) tail: f32,
    pub(super) event: u8,
    pub(super) rev: u32,
    pub(super) knock: f32,
    pub(super) grip: Option<(u16, Point)>,
}
impl Default for Hull {
    fn default() -> Self {
        Self {
            braced: false,
            seen: false,
            route: 0,
            walking: 0.,
            after: 0.,
            water: 0.23,
            slide: 0.,
            speed: 0.,
            heel: 0.,
            angular: 0.,
            wake: 0.,
            stroke: 0.,
            count: 0,
            head: 83.6,
            tail: 410.52,
            event: 0,
            rev: 0,
            knock: 0.,
            grip: None,
        }
    }
}
impl Hull {
    pub(super) fn point(&self, x: f32, y: f32) -> Point {
        let lift = 0.16 * (self.tail - 369.) + 6.4 * self.water;
        Point::new(x + self.slide, 377. + lift + self.heel * (x + 34.) + y)
    }
    pub(super) fn cork(&self) -> Point {
        self.point(-72. + 102. * self.walking, -12.)
    }
    pub(super) fn home(&self, k: u16) -> Point {
        match k {
            3800 => self.point(-205., 8.),
            3801 => self.point(18., 8.),
            3802 => {
                let answer = (1. - (self.knock - 0.62).abs() * 11.).clamp(0., 1.);
                self.point(
                    74.,
                    10. - 13. * self.wake - 4. * answer * (1. - self.walking),
                )
            }
            3804 => self.point(74., 10.),
            3803 => self.cork(),
            3805 => Point::new(149., 377.),
            3806 => self.point(110., -16.),
            _ if self.route == 1 => self.point(62., -5.),
            _ => Point::new(143., 389.),
        }
    }
    fn signal(&mut self, event: u8) {
        self.rev = self.rev.wrapping_add(1);
        self.event = event;
    }
    fn spurt(&mut self) {
        self.angular = (self.angular - 0.095).max(-0.28);
        self.wake = 1.;
        self.signal(1);
    }
    pub(super) fn touch(&mut self, k: u16) {
        match k {
            3800 | 3801 if self.head.abs() > 13. => self.spurt(),
            3800 | 3801 if !self.braced => {
                self.braced = true;
                self.angular -= 0.04;
                self.signal(2);
            }
            3802 if self.braced => {
                self.seen = true;
                self.wake = 0.85;
                self.signal(3);
            }
            3802 => self.spurt(),
            3807 if self.after >= 1. && self.stroke == 0. => {
                self.stroke = STROKE;
                self.count = self.count.saturating_add(1);
                self.signal(7);
            }
            _ => {}
        }
    }
    pub(super) fn place(&mut self) {
        let Some((kind, pos)) = self.grip.take() else {
            return;
        };
        let target = self.home(if kind == 3803 { 3804 } else { 3806 });
        if pos.distance(target) > 17. || !self.braced || !self.seen {
            self.angular += 0.025;
            self.signal(4);
            return;
        }
        self.route = if kind == 3803 { 1 } else { 2 };
        self.signal(4 + self.route);
    }
    pub(super) fn advance(&mut self, dt: f32) {
        if self.braced && self.route == 0 && self.head.abs() > 17. {
            self.braced = false;
            self.grip = None;
            self.spurt();
        }
        let moving = f32::from(self.braced) - self.walking;
        self.walking += moving.clamp(-dt * 0.57, dt * 0.57);
        self.return_knock(dt);
        self.wake = (self.wake - dt * 0.8).max(0.);
        self.stroke = (self.stroke - dt).max(0.);
        if self.route > 0 {
            self.after = (self.after + dt * 0.19).min(1.);
        }
        let outlet = if self.route > 0 {
            (self.after * 3. - 0.65).clamp(0., 1.)
        } else {
            0.
        };
        let feed =
            (0.026 + 0.077 * (self.head.abs() / 105.).min(1.) + 0.13 * self.wake) * (1. - outlet);
        self.water = (self.water + dt * (feed * (0.79 - self.water) - outlet * 0.85 * self.water))
            .clamp(0., 1.);
        self.motion(dt);
    }
    fn return_knock(&mut self, dt: f32) {
        if self.braced || self.route > 0 {
            return;
        }
        let earlier = self.knock;
        self.knock = (self.knock + dt / 4.7) % 1.;
        if earlier <= 0.35 && self.knock > 0.35 {
            self.angular += 0.039;
        }
        if earlier <= 0.62 && self.knock > 0.62 {
            self.angular -= 0.025;
            self.wake = self.wake.max(0.28);
        }
    }
    fn motion(&mut self, dt: f32) {
        let trip = match self.route {
            1 => 111. * self.after,
            2 => 23. * self.after,
            _ => 0.,
        };
        let downstream = self.head.clamp(-105., 105.) * 0.037 * f32::from(!self.braced);
        let pull = if self.route == 1 {
            (self.stroke / STROKE * std::f32::consts::PI).sin() * 9.
        } else {
            0.
        };
        self.speed += dt * (2.8 * (trip + downstream + pull - self.slide) - 2.1 * self.speed);
        self.slide += dt * self.speed;
        let torque = (self.head / 2650.).clamp(-0.045, 0.045) * f32::from(!self.braced)
            + 0.014 * self.water
            - 0.006 * self.walking;
        self.angular += dt * (8.4 * (torque - self.heel) - 2.1 * self.angular);
        self.heel += dt * self.angular;
    }
}
