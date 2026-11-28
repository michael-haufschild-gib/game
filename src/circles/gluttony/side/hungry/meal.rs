use crate::core::props::Point;

pub(super) const HOME: [f32; 2] = [737., 670.];
pub(super) const HANDS: [Point; 2] = [Point::new(738., 358.), Point::new(680., 363.)];
pub(super) const HARD_PAN: Point = Point::new(653., 402.);
pub(super) const NOTCH: Point = Point::new(702., 363.);
pub(super) const RAIL_Y: f32 = 374.;
pub(super) const LAND: f32 = 0.96;

#[derive(Clone, Copy)]
pub(super) struct Meal {
    pub(super) shelf: [f32; 2],
    pub(super) on_shelf: [bool; 2],
    pub(super) filled: [f32; 2],
    pub(super) spoon: f32,
    pub(super) spoon_bay: u8,
    pub(super) film: f32,
    pub(super) falling: f32,
    pub(super) age: f32,
    pub(super) drawn: f32,
    pub(super) measured: f32,
    pub(super) pot: f32,
    pub(super) waste: f32,
    pub(super) eaten: f32,
    pub(super) recipient: u8,
    pub(super) handover: f32,
    pub(super) sharing: f32,
    pub(super) served: bool,
    pub(super) splash: f32,
}
impl Meal {
    pub(super) const fn fresh() -> Self {
        Self {
            shelf: HOME,
            on_shelf: [false; 2],
            filled: [0.; 2],
            spoon: 0.,
            spoon_bay: 0,
            film: 0.,
            falling: 0.,
            age: 0.,
            drawn: 0.,
            measured: 0.,
            pot: 0.,
            waste: 0.,
            eaten: 0.,
            recipient: 0,
            handover: 0.,
            sharing: 0.,
            served: false,
            splash: 0.,
        }
    }
    pub(super) fn pour(&mut self, level: f32, lands: bool) -> f32 {
        self.drawn += 17.;
        if !lands {
            self.pot += 17.;
            return level;
        }
        let serving = (32. * (1. - level)).clamp(0., 16.);
        self.measured += serving;
        self.pot += 16. - serving;
        self.rest(1.);
        level + serving / 32.
    }
    fn rest(&mut self, amount: f32) {
        let fresh = (2. - self.film).min(amount);
        self.film += fresh;
        self.waste += amount - fresh;
    }
    pub(super) fn portion(&self, i: usize) -> Point {
        Point::new(self.shelf[i], if self.on_shelf[i] { RAIL_Y } else { 392. })
    }
    pub(super) fn place(&mut self, k: u16, p: Point) {
        if k == 2803 {
            self.scoop(p);
            return;
        }
        if k > 2801 || self.recipient != 0 {
            return;
        }
        let i = usize::from(k - 2800);
        if p.distance(HANDS[i]) < 12. && self.filled[i] > 0.5 {
            self.accept(i);
            return;
        }
        if (688. ..=748.).contains(&p.x) && (367. ..=382.).contains(&p.y) {
            if self.on_shelf[1 - i] && (self.shelf[1 - i] - p.x).abs() < 16. {
                return;
            }
            self.shelf[i] = p.x;
            self.on_shelf[i] = true;
        } else if p.distance(Point::new(HOME[i], 392.)) < 16. {
            self.shelf[i] = HOME[i];
            self.on_shelf[i] = false;
        }
    }
    fn accept(&mut self, i: usize) {
        self.eaten += self.filled[i];
        self.filled[i] = 0.;
        self.recipient = i as u8 + 1;
        self.handover = 0.;
        self.sharing = 0.;
    }
    fn scoop(&mut self, p: Point) {
        if p.distance(HARD_PAN) < 21. && self.spoon == 0. && self.served {
            self.drawn += 1.;
            self.spoon = 1.;
            self.spoon_bay = 1;
        } else if p.distance(NOTCH) < 14. && self.spoon > 0. {
            self.rest(self.spoon);
            self.spoon = 0.;
            self.spoon_bay = 2;
        }
    }
    pub(super) fn drop_at(self) -> Point {
        Point::new(
            706. + 27. * self.age,
            351. + 12. * self.age + 65. * self.age * self.age,
        )
    }
    pub(super) fn advance(&mut self, dt: f32, held: Option<(u16, Point)>, watch: bool) {
        self.splash = (self.splash - dt * 2.).max(0.);
        if self.recipient > 0 {
            self.handover = (self.handover + dt * 0.39).min(1.);
        }
        if watch {
            self.sharing = (self.sharing + dt * 0.12).min(1.);
        }
        if self.falling == 0. {
            self.falling = self.film.min(1.);
            self.film -= self.falling;
            self.age = 0.;
        }
        if self.falling <= 0. {
            return;
        }
        self.age = (self.age + dt).min(LAND);
        let at = self.drop_at();
        for i in 0..2 {
            if self.distance(i, at, held) < 1. {
                let kept = (1. - self.filled[i]).min(self.falling);
                self.filled[i] += kept;
                self.waste += self.falling - kept;
                self.falling = 0.;
                return;
            }
        }
        if self.age >= LAND {
            self.waste += self.falling;
            self.falling = 0.;
            self.splash = 1.;
        }
    }
    fn distance(self, i: usize, at: Point, held: Option<(u16, Point)>) -> f32 {
        if self.recipient > 0 {
            return 2.;
        }
        let p = held
            .filter(|(k, _)| usize::from(*k) == 2800 + i)
            .map_or_else(|| self.portion(i), |(_, h)| h);
        let half = if i == 0 { 7.3 } else { 10. };
        ((p.x - at.x) / half).hypot((p.y - at.y) / 3.4)
    }
}
