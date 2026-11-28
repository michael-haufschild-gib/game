use super::*;

impl Work<14> for Press {
    const COUNT: u32 = 13;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.delivered && self.stopped();
        Some(match id {
            0 => item(M::Roller, xy(self.roller, 375.), self.ink > 0, free),
            1 | 2 => {
                let i = (id - 1) as usize;
                item(M::Sheet, self.sheet(i), self.sheets[i] > 0, free)
            }
            3 => item(
                M::Coupler,
                xy(372. + 125. * self.ratio, 290.),
                self.ratio > 0.5,
                free,
            ),
            4 => item(
                M::Gutter,
                xy(704., 397. - 53. * self.gate),
                self.gate > 0.05,
                !self.delivered,
            ),
            5 => {
                let p = self
                    .brake
                    .checked_sub(1)
                    .map_or(xy(675., 397.), |n| BRAKES[usize::from(n)]);
                item(M::Brake, p, self.brake > 0, free)
            }
            6 => item(M::Latch, xy(345., 319.), !self.stopped(), free),
            7 => item(
                M::Delivery,
                xy(695., 315.),
                self.proof == 3,
                free && self.proof == 3,
            ),
            8 | 9 => item(M::Eye, PINS[(id - 8) as usize], false, false),
            10 | 11 => item(M::Eye, BRAKES[(id - 10) as usize], false, false),
            12 => item(
                M::Pendulum,
                xy(393., 251. + 57. * self.travel),
                !self.stopped(),
                false,
            ),
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 | 3 | 4 => Handle::Rail,
            1 | 2 | 5 => Handle::Loose,
            _ => Handle::Touch,
        }
    }
    fn move_to(&mut self, id: u32, p: Point) {
        match id {
            0 => self.roll(p.x),
            3 => self.ratio = frac(p.x, 372., 497.),
            4 => self.gate = frac(p.y, 397., 344.),
            _ => {}
        }
    }
    fn lift(&mut self, id: u32) {
        match id {
            1 | 2 => self.sheets[(id - 1) as usize] = 0,
            5 => self.brake = 0,
            _ => {}
        }
    }
    fn place(&mut self, id: u32, p: Point) {
        match id {
            1 | 2 => {
                let i = (id - 1) as usize;
                let slot = nearest(p, &PINS, 26.).map_or(0, |s| s as u8 + 1);
                if !self.sheets.contains(&slot) {
                    self.sheets[i] = slot;
                }
            }
            5 => self.brake = nearest(p, &BRAKES, 29.).map_or(0, |n| n as u8 + 1),
            _ => {}
        }
    }
    fn touch(&mut self, id: u32) {
        match id {
            6 => self.start(),
            7 if self.proof == 3 => self.delivered = true,
            _ => {}
        }
    }
    fn advance(&mut self, dt: f32) {
        if self.delivered {
            return;
        }
        self.float = (self.float
            + dt * (self.gate * (1. - self.float) * 1.32 - 0.16 * self.float.sqrt()))
        .clamp(0., 1.);
        match self.cycle {
            1 => self.press(dt),
            2 => self.rewind(dt),
            _ => {}
        }
    }
    fn meter(&self, f: u32) -> f32 {
        match f {
            0 => self.proof as f32 / 3.,
            1 => self.float,
            2 => self.travel,
            3 => self.delivered.into(),
            4 => self.ink.into(),
            5 => self.proof.into(),
            6 => self.gate * (1. - self.float),
            7 => self.velocity,
            8 => self.cycle.into(),
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 14] {
        [
            self.roller,
            self.ink.into(),
            self.sheets[0].into(),
            self.sheets[1].into(),
            self.ratio,
            self.gate,
            self.float,
            self.brake.into(),
            self.cycle.into(),
            self.travel,
            self.velocity,
            self.printed.into(),
            self.proof.into(),
            self.delivered.into(),
        ]
    }
    fn read(
        [
            roller,
            ink,
            a,
            b,
            ratio,
            gate,
            float,
            brake,
            cycle,
            travel,
            velocity,
            p,
            m,
            r,
        ]: [f32; 14],
    ) -> Option<Self> {
        let s = Self {
            roller,
            ink: slot(ink, 7)?,
            sheets: [slot(a, 2)?, slot(b, 2)?],
            ratio,
            gate,
            float,
            brake: slot(brake, 2)?,
            cycle: slot(cycle, 2)?,
            travel,
            velocity,
            printed: flag(p)?,
            proof: slot(m, 3)?,
            delivered: flag(r)?,
        };
        ((373.0..=637.).contains(&roller)
            && [ratio, gate, float, travel].into_iter().all(unit)
            && (-4.0..=4.).contains(&velocity)
            && (a == 0. || b == 0. || a != b)
            && s.sound_stroke()
            && (!s.delivered || s.proof == 3 && s.stopped()))
        .then_some(s)
    }
}
