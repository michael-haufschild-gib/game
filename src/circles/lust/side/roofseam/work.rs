use super::rain::Canvas;
use crate::core::props::Point;
pub(super) const WING: f32 = 14. * 960.;
pub(super) const BANK: f32 = -95.;
pub(super) const GIVE: f32 = 51.;
pub(super) const START: f32 = -31.;
pub(super) const PEG: Point = Point::new(-69., 352.);
pub(super) fn floor(x: f32) -> f32 {
    let scene = if x < 0. { 13 } else { 14 };
    crate::physics::traverse::working_floor(scene, WING + x - scene as f32 * 960.)
}
#[derive(Clone, Copy)]
pub(super) struct Shift {
    pub(super) cloth: Canvas,
    pub(super) stage: u8,
    pub(super) x: f32,
    pub(super) velocity: f32,
    pub(super) effort: f32,
    pub(super) heat: f32,
    pub(super) soaked: bool,
}
impl Shift {
    pub(super) const fn new() -> Self {
        Self {
            cloth: Canvas::new(),
            stage: 0,
            x: START,
            velocity: 0.,
            effort: 0.,
            heat: 0.,
            soaked: false,
        }
    }
    pub(super) fn bearing(self) -> f32 {
        let (start, end, t) = match self.stage {
            2 => (1., -1., self.effort),
            3 => (-1., 1., ((self.effort - 0.36) / 0.64).clamp(0., 1.)),
            _ => return 1.,
        };
        start + (end - start) * t * t * (3. - 2. * t)
    }
    pub(super) fn hand(self) -> Point {
        let high = if self.stage == 1 {
            -22. * self.cloth.shoulder()
        } else {
            0.
        };
        let bearing = self.bearing();
        let x = 0.5 + 15.5 * bearing;
        let reach = if self.stage == 6 {
            self.effort * 6.
        } else {
            0.
        };
        Point::new(
            self.x + x + reach,
            floor(self.x) - 45. + high - 5. * (1. - bearing.abs()),
        )
    }
    pub(super) fn scoop(self) -> Point {
        if self.stage <= 1 {
            return PEG;
        }
        if self.stage == 7 {
            return Point::new(74., floor(74.) - 41.);
        }
        self.hand()
    }
    pub(super) fn ember(self) -> Point {
        let p = self.scoop();
        if self.stage == 7 {
            return Point::new(84., 383.);
        }
        if self.stage != 6 {
            return Point::new(p.x + 19. * self.bearing(), p.y - 2.);
        }
        let fall = ((self.effort - 0.45) / 0.55).clamp(0., 1.);
        let lip = Point::new(p.x + 19., p.y - 2. + self.effort.min(0.45) * 10.);
        Point::new(
            lip.x + (84. - lip.x) * fall,
            lip.y + (383. - lip.y) * fall * fall,
        )
    }
    pub(super) fn offer(&mut self, end: Point) {
        if self.stage == 1 && self.cloth.shoulder() < 0.26 && end.distance(self.hand()) <= 22. {
            self.change(2);
        }
    }
    pub(super) fn repeat(&mut self) {
        if self.stage == 5 {
            self.change(2);
        }
    }
    fn change(&mut self, stage: u8) {
        self.stage = stage;
        self.effort = 0.;
        self.velocity = 0.;
    }
    fn walk(&mut self, to: f32, dt: f32) -> bool {
        let run = to - self.x;
        let pace = (run.abs() * 4.4 + 4.).min(42.) * run.signum();
        self.velocity += (pace - self.velocity).clamp(-147. * dt, 147. * dt);
        let stride = self.velocity * dt;
        if run.abs() <= stride.abs() && stride.signum() == run.signum() {
            self.x = to;
            return true;
        }
        self.x += stride;
        false
    }
    fn cross(&mut self, dt: f32) {
        // The open pan projects ahead of her hand. The leak only removes heat
        // while that same pan passes under the falling water.
        let pan = self.ember().x;
        let wash = (1. - ((pan - 12.) / 22.).abs()).max(0.) * self.cloth.spill;
        self.heat = (self.heat - dt * (0.012 + wash * 8.6)).max(0.);
        if self.heat < 0.10 {
            self.heat = 0.;
            self.soaked = true;
            self.change(5);
        } else if self.walk(GIVE, dt) {
            self.change(6);
        }
    }
    pub(super) fn tick(&mut self, dt: f32, hand: Option<f32>) {
        if self.stage == 0 {
            return;
        }
        self.cloth.tick(dt, hand);
        match self.stage {
            2 => {
                self.effort = (self.effort + dt * 2.2).min(1.);
                if self.walk(BANK, dt) {
                    self.change(3);
                }
            }
            3 => {
                self.effort = (self.effort + dt * 1.5).min(1.);
                self.heat = self.effort;
                if self.effort == 1. {
                    self.change(4);
                }
            }
            4 => self.cross(dt),
            6 => {
                self.effort = (self.effort + dt * 1.3).min(1.);
                if self.effort == 1. {
                    self.change(7);
                }
            }
            _ => {}
        }
    }
}
