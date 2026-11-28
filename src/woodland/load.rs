use super::branches::Grove;
#[derive(Clone, Copy)]
pub(super) struct Wood {
    pub(super) snare: u8,
    pub(super) hold: u8,
    pub(super) hem: f32,
    pub(super) sight: bool,
    pub(super) pivot: f32,
    pub(super) landed: u8,
    pub(super) roll: f32,
    pub(super) speed: f32,
    pub(super) age: f32,
    pub(super) light: f32,
    pub(super) boards: u8,
    pub(super) choice: u8,
    pub(super) groves: [Grove; 4],
}
impl Wood {
    pub(super) const fn new() -> Self {
        Self {
            snare: 0,
            hold: 0,
            hem: 0.23,
            sight: false,
            pivot: 861.,
            landed: 0,
            roll: 0.,
            speed: 0.,
            age: 0.,
            light: 333.,
            boards: 0,
            choice: 0,
            groves: [Grove::bare(); 4],
        }
    }
    pub(super) const fn side(self) -> f32 {
        match self.hold {
            1 => -1.,
            2 => 1.,
            _ => 0.,
        }
    }
    pub(super) fn projection(self) -> f32 {
        // At the camera's registered linen plane the fork is magnified 1.45×.
        // The lamp itself travels on the original Plaster Hands practical rail.
        let claw = 233. + 12. * self.side();
        self.light + (claw - self.light) * 1.45
    }
    pub(super) fn band(self) -> f32 {
        100. + 128. * self.hem
    }
    pub(super) fn registered(self) -> bool {
        self.hold != 0 && (self.projection() - self.band()).abs() < 8.
    }
    pub(super) fn ready(self) -> bool {
        self.boards == 3
            && self.choice != 0
            && self.sight
            && (self.centre() - self.pivot).abs() < 4.7
            && self.roll.abs() < 0.047
            && self.speed.abs() < 0.10
    }
    pub(super) fn centre(self) -> f32 {
        let left = f32::from(self.boards & 1) * 0.21;
        let right = f32::from((self.boards >> 1) & 1) * 0.21;
        let blanket = self.choice == 1;
        let end = if blanket { 805. } else { 913. };
        let pack = match self.choice {
            1 => 1.12,
            2 => 0.92,
            _ => 0.,
        };
        (860. * 0.38 + 837. * left + 879. * right + end * pack) / (0.38 + left + right + pack)
    }
    pub(super) fn advance(&mut self, dt: f32) {
        let fixed = 0.23 * self.side();
        for (i, g) in self.groves.iter_mut().enumerate() {
            g.step(dt, if i <= 1 { fixed } else { 0. });
        }
        self.catch();
        let desired = ((self.centre() - self.pivot) * 0.007).clamp(-0.26, 0.26);
        self.speed += (20. * (desired - self.roll) - 5.8 * self.speed) * dt;
        self.roll = (self.roll + self.speed * dt).clamp(-0.33, 0.33);
        if self.landed > 0 {
            self.age = (self.age + dt).min(5.);
        }
    }
    fn catch(&mut self) {
        let a = self.groves[0].angle(0);
        if self.hold == 0 && ((a < -0.12 && self.snare == 1) || (a > 0.12 && self.snare == 2)) {
            self.hold = self.snare;
        }
    }
}
