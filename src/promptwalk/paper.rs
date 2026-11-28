pub(super) const TEETH: usize = 40;
#[derive(Clone, Copy)]
pub(super) struct Paper {
    pub(super) bridge: f32,
    pub(super) draw: f32,
    pub(super) written: usize,
    pub(super) paired: bool,
    pub(super) stylus: [u8; TEETH],
}
fn tent(t: f32, at: f32, half: f32) -> f32 {
    (1. - (t - at).abs() / half).clamp(0., 1.)
}
fn page(t: f32) -> f32 {
    0.68 * tent(t, 0.19, 0.065) - 0.42 * tent(t, 0.25, 0.034) + 0.49 * tent(t, 0.315, 0.045)
        - 0.91 * tent(t, 0.384, 0.025)
}
pub(super) fn impression(t: f32, swing: f32) -> f32 {
    page(t) * ((swing - 0.50) / 0.22).clamp(0., 1.)
        + 1.25 * tent(t, 0.42, 0.12) * ((swing - 0.94) / 0.12).clamp(0., 1.)
}
pub(super) fn upper(t: f32, swing: f32) -> f32 {
    impression(t, swing) + 0.93 * tent(t, 0.505, 0.025)
}
fn writing(t: f32) -> f32 {
    0.91 * tent(t, 0.69, 0.062) - 0.48 * tent(t, 0.748, 0.035) + 0.78 * tent(t, 0.848, 0.048)
        - 0.40 * tent(t, 0.89, 0.025)
}
pub(super) fn lower(t: f32, u: f32) -> f32 {
    let nib = tent(u, 0.83, 0.50).powi(2);
    let boards = tent(u, 0.14, 0.68);
    0.93 * tent(t, 0.505, 0.025)
        + boards * (0.72 * tent(t, 0.54, 0.064) - 0.25 * tent(t, 0.615, 0.046))
        + nib * writing(t)
}
impl Paper {
    pub(super) const fn fresh() -> Self {
        Self {
            bridge: 0.15,
            draw: 0.,
            written: 0,
            paired: false,
            stylus: [0; TEETH],
        }
    }
    pub(super) fn sweep(&mut self, to: f32) {
        let n = (to * TEETH as f32).round() as usize;
        if n > self.written {
            self.stylus[self.written..n].fill((self.bridge * 255.).round() as u8);
        } else {
            self.stylus[n..self.written].fill(0);
        }
        self.written = n;
        self.draw = to;
    }
    pub(super) fn mark(self, i: usize) -> f32 {
        lower(
            (i as f32 + 0.5) / TEETH as f32,
            f32::from(self.stylus[i]) / 255.,
        )
    }
    pub(super) fn two_strokes(self) -> bool {
        self.written == TEETH && self.mark(27) > 0.44 && self.mark(33) > 0.32
    }
}
