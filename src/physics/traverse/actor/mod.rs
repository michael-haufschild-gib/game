mod contacts;
pub(super) mod immersion;
mod vertical;
mod wind;
use super::terrain::{self, Kind, Span};

const GRAVITY: f32 = 565.0;
const JUMP: f32 = 225.0;
pub(super) const WALL_STEP: f32 = 7.0;
pub(super) const HAND_REACH: f32 = 61.0;
pub(super) const MIN_X: f32 = 42.0;

#[derive(Clone, Copy, PartialEq)]
#[repr(u8)]
pub(super) enum Mode {
    Idle,
    Walk,
    Run,
    Rise,
    Fall,
    Hang,
    Climb,
    Swim,
    Crawl,
}

pub(crate) struct Actor {
    pub(crate) riding: Option<super::rides::Deck>,
    pub(super) boarding: Option<(u32, f32)>,
    pub(super) carrier_velocity: (f32, f32),
    pub(crate) x: f32,
    pub(super) y: f32,
    pub(crate) vx: f32,
    pub(crate) vy: f32,
    pub(super) mode: Mode,
    pub(crate) facing: f32,
    pub(crate) target: f32,
    pub(crate) target_y: f32,
    pub(super) limit: f32,
    pub(crate) pace: u32,
    pub(super) anchor: f32,
    pub(super) top: f32,
    pub(super) grip_age: f32,
    /// Signed distance travelled under the body's own effort on a support.
    pub(super) walked: f32,
    pub(super) stroke: f32,
    pub(super) swim_effort: f32,
    front_water: bool,
    pub(super) remainder: f32,
}

impl Actor {
    pub(crate) fn new(x: f32, limit: f32) -> Self {
        let x = x.clamp(MIN_X, limit);
        let span = terrain::walking(x,f32::NEG_INFINITY);
        let water = span.kind == Kind::Pool;
        let y = if water {
            span.water + 26.0
        } else {
            span.height(x)
        };
        Self {
            riding: None,
            boarding: None,
            carrier_velocity: (0., 0.),
            x,
            y,
            vx: 0.0,
            vy: 0.0,
            mode: if water {
                Mode::Swim
            } else if terrain::low_at(x) {
                Mode::Crawl
            } else {
                Mode::Idle
            },
            facing: 1.0,
            target: x,
            target_y: y,
            limit,
            pace: 0,
            anchor: x,
            top: y,
            grip_age: 0.0,
            walked: 0.0,
            stroke: 0.0,
            swim_effort: 0.0,
            front_water: false,
            remainder: 0.0,
        }
    }

    pub(crate) fn restore_height(&mut self, y: f32) {
        self.restore_surface(y, None);
    }

    pub(crate) fn restore_surface(&mut self, y: f32, support: Option<u32>) {
        let span = terrain::walking(self.x,y);
        self.y = y;
        self.recover_support(support, span.height(self.x));
        if self.riding.is_some() {
            self.target_y = self.y;
            return;
        }
        let floor = span.height(self.x);
        self.y = y.clamp(140.0, floor);
        // Saved feet date from this body's own step; a support that moved after
        // it (the icehands leaf, bending dock ice) may sit a little lower.
        // `ground` keeps a standing body on any drop below WALL_STEP, so
        // restoring does too, and a checkpoint written that way still loads.
        if span.kind != Kind::Pool && floor - self.y < WALL_STEP {
            self.y = floor;
        }
        self.mode = if span.kind == Kind::Pool && self.y > self.line(span) {
            Mode::Swim
        } else if self.y < floor - 0.01 {
            Mode::Fall
        } else if terrain::low_at(self.x) || crate::circles::treachery::side::icehands::stoop(self.x,self.y) {
            Mode::Crawl
        } else {
            Mode::Idle
        };
        self.target_y = self.idle_aim();
    }

    pub(super) fn speed(&self) -> f32 {
        match self.pace {
            1 => 184.0,
            2 => 72.0,
            _ => 108.0,
        }
    }

    fn steer(&mut self, dt: f32, scale: f32, acceleration: f32) -> f32 {
        let delta = self.target - self.x;
        if delta.abs() > 0.05 {
            self.facing = delta.signum();
        }
        let desired =
            self.speed().min((2.0 * acceleration * delta.abs()).sqrt()) * scale * delta.signum();
        self.vx = self.wind_velocity(dt, desired, acceleration);
        let dx = self.vx * dt;
        if dx.signum() == delta.signum() && dx.abs() >= delta.abs() {
            self.vx = 0.0;
            return self.target;
        }
        (self.x + dx).clamp(MIN_X, self.limit)
    }

    pub(super) fn tick(&mut self, dt: f32) {
        match self.mode {
            Mode::Idle | Mode::Walk | Mode::Run | Mode::Crawl => self.ground(dt),
            Mode::Rise | Mode::Fall => self.air(dt),
            Mode::Hang | Mode::Climb => self.climb(dt),
            Mode::Swim => self.swim(dt),
        }
    }

    fn ground(&mut self, dt: f32) {
        let span = self.footing(self.x);
        if self.launch(span) {
            self.mode = Mode::Rise;
            self.vy = -JUMP;
            self.air(dt);
            return;
        }
        let low = terrain::low_at(self.x) || terrain::low_at(self.x + 10. * self.facing)
            || crate::circles::treachery::side::icehands::stoop(self.x,self.y);
        let scale = if low { 48. / self.speed() } else { 1. };
        let next = self.steer(dt, scale, 520.0);
        if self.wait_on_deck(next) {
            self.vx = 0.;
            self.mode = Mode::Idle;
            return;
        }
        if self.wall(next) {
            return;
        }
        self.x = next;
        let floor = self.footing(next).height(next);
        if floor - self.y > WALL_STEP {
            self.mode = Mode::Fall;
            self.vy = 0.0;
            return;
        }
        self.y = floor;
        self.mode = if terrain::low_at(next) || crate::circles::treachery::side::icehands::stoop(next,self.y) {
            Mode::Crawl
        } else if self.vx.abs() < 0.5 {
            Mode::Idle
        } else if self.vx.abs() > 133.0 {
            Mode::Run
        } else {
            Mode::Walk
        };
    }

    fn launch(&self, span: Span) -> bool {
        if (self.target - self.x).abs() < 8.0 {
            return false;
        }
        let dir = self.facing;
        let edge = if dir > 0.0 { span.right } else { span.left };
        if (edge - self.x).abs() > 10.0 {
            return false;
        }
        let next = terrain::walking(edge + dir * 0.25,self.y);
        if let Some(d) = self.riding
            && d.contains(self.x)
            && matches!(next.kind, Kind::Pool | Kind::Gap)
        {
            let shore = if dir > 0. { next.right } else { next.left };
            let diving = next.kind == Kind::Pool
                && self.target_y > next.water + 12.
                && terrain::sample(self.target).kind == Kind::Pool;
            return diving
                || ((self.target - shore) * dir >= 0.
                    && (shore - edge).abs() < self.speed() * 0.62);
        }
        if next.kind != Kind::Gap {
            return false;
        }
        let far = if dir > 0.0 { next.right } else { next.left };
        (self.target - far) * dir >= 0.0
            && next.right - next.left + 8.0 < self.speed() * (2.0 * JUMP / GRAVITY)
    }
}
