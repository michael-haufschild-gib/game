#[derive(Clone, Copy)]
pub(super) struct Timber {
    lift: f32,
    speed: f32,
    shelf: f32,
    shelf_speed: f32,
    wedged: bool,
    shown: bool,
}
impl Timber {
    pub(super) const fn shut() -> Self {
        Self {
            lift: 0.,
            speed: 0.,
            shelf: 0.,
            shelf_speed: 0.,
            wedged: false,
            shown: false,
        }
    }
    pub(super) fn recover(beat: u32, lift: f32, speed: f32, shelf: f32) -> Self {
        let mut board = Self::shut();
        if (1..=3).contains(&beat) {
            board.lift = 1.;
            board.wedged = true;
            board.shelf = 1.;
            board.shown = true;
        }
        if beat == 4 {
            board.shelf = 1.;
            board.shown = true;
        }
        let valid = (0. ..=1.).contains(&lift)
            && (-6. ..=6.).contains(&speed)
            && (0. ..=1.).contains(&shelf);
        if valid && (beat == 0 || beat == 3) {
            board.lift = lift;
            board.speed = speed;
            board.shelf = shelf;
            board.wedged = beat == 3 && lift >= 0.985;
        }
        board
    }
    pub(super) fn borne(self) -> bool {
        self.lift < 0.025 && self.speed.abs() < 0.36
    }
    pub(super) fn advance(&mut self, dt: f32, target: f32, brace: bool) {
        let steps = (dt * 120.).ceil() as u8;
        for _ in 0..steps {
            self.step(dt / f32::from(steps), target, brace);
        }
    }
    fn step(&mut self, dt: f32, target: f32, brace: bool) {
        if (0. ..0.94).contains(&target) {
            self.wedged = false;
        }
        if !self.wedged {
            let gravity = 2.5 * (1. - 0.48 * self.lift);
            let arm = if target < 0. {
                0.
            } else {
                gravity + 25. * (target - self.lift) - 6.4 * self.speed
            };
            self.speed += (arm - gravity - 1.8 * self.speed) * dt;
            self.lift += self.speed * dt;
            if self.lift <= 0. || self.lift >= 1. {
                self.speed = 0.;
                self.lift = self.lift.clamp(0., 1.);
            }
            if brace && self.lift > 0.985 && target > 0.985 {
                self.wedged = true;
                self.shown = true;
                self.lift = 1.;
                self.speed = 0.;
            }
        }
        let unfolding = if self.shown {
            1.
        } else {
            (self.lift * 1.22 - 0.14).clamp(0., 1.)
        };
        self.shelf_speed += (42. * (unfolding - self.shelf) - 8.5 * self.shelf_speed) * dt;
        self.shelf = (self.shelf + self.shelf_speed * dt).clamp(0., 1.);
    }
    pub(super) fn field(self, k: u32) -> f32 {
        let a = (-14_f32).atan2(66.) + self.lift * 1.39;
        match k {
            0 => self.lift,
            1 => self.speed,
            2 => f32::from(u8::from(self.wedged)),
            3 => self.shelf,
            4 => 810. - 66_f32.hypot(14.) * a.cos(),
            5 => 409. - 66_f32.hypot(14.) * a.sin(),
            6 => f32::from(u8::from(self.borne())),
            7..=24 => {
                let delay = ((k - 7) * 7 % 18) as f32 * 0.022;
                ((self.shelf - delay) / (1. - delay)).clamp(0., 1.)
            }
            _ => 0.,
        }
    }
}
