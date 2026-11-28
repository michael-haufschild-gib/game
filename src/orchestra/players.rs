//! Each stub has a crease spring and two neighbours on its own tape.
#[derive(Clone, Copy)]
pub(super) struct Row {
    angle: [f32; 18],
    speed: [f32; 18],
}
impl Row {
    pub(super) const fn still() -> Self {
        Self {
            angle: [0.; 18],
            speed: [0.; 18],
        }
    }
    pub(super) fn touch(&mut self, i: usize, force: f32) {
        if let Some(v) = self.speed.get_mut(i) {
            *v = (*v + force * 2.5).clamp(-3., 3.);
        }
    }
    pub(super) fn advance(&mut self, dt: f32) {
        let steps = (dt * 120.).ceil() as u8;
        for _ in 0..steps {
            self.step(dt / f32::from(steps));
        }
    }
    fn step(&mut self, dt: f32) {
        let old = self.angle;
        for (i, a) in self.angle.iter_mut().enumerate() {
            let l = if i % 9 == 0 { old[i] } else { old[i - 1] };
            let r = if i % 9 == 8 { old[i] } else { old[i + 1] };
            self.speed[i] += (19. * (l + r - 2. * old[i])
                - (31. + (i % 5) as f32 * 3.) * old[i]
                - 4.3 * self.speed[i])
                * dt;
            *a += self.speed[i] * dt;
        }
    }
    pub(super) fn turn(&self, index: usize) -> f32 {
        self.angle.get(index).copied().unwrap_or_default()
    }
}
