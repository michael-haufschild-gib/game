use super::unit;

const SECTIONS: usize = 6;
const HUSKS: usize = 16;
const MASS: f32 = 1. / 12.;
const SIEVE: f32 = (444. - 377.) / (663. - 377.);
const CELLS_PER_SECOND: f32 = 3.6;
pub(super) const FIELDS: usize = 2 * SECTIONS + HUSKS + 1;

pub(super) struct Race {
    depth: [f32; SECTIONS],
    drift: [f32; SECTIONS],
    husks: [f32; HUSKS],
    feed: f32,
}

pub(super) fn flux(depth: f32) -> f32 {
    depth * velocity(depth)
}

fn velocity(depth: f32) -> f32 {
    0.7 + 0.3 * depth.sqrt()
}

impl Race {
    pub(super) fn steady(head: f32) -> Self {
        Self {
            depth: [head; SECTIONS],
            drift: [0.; SECTIONS],
            husks: [-1.; HUSKS],
            feed: 0.,
        }
    }

    fn release(&mut self, inlet: f32, dt: f32) {
        self.feed += 8.4 * inlet * dt;
        if self.feed >= 1.
            && let Some(spot) = self.husks.iter_mut().find(|p| **p < 0.)
        {
            *spot = 0.;
            self.feed -= 1.;
        }
        self.feed = self.feed.min(1.);
    }

    fn advect(&mut self, dt: f32, trap: bool, captured: &mut f32) {
        for x in self.husks.iter_mut().filter(|x| **x >= 0.) {
            let column = ((*x * SECTIONS as f32) as usize).min(SECTIONS - 1);
            let h = self.depth[column];
            let afloat = (h / 0.12).min(1.);
            let speed = afloat * velocity(h) * CELLS_PER_SECOND / SECTIONS as f32;
            let next = *x + speed * dt;
            let caught = *x < SIEVE && next >= SIEVE && trap && *captured + MASS < 1.0001;
            if caught {
                *captured = (*captured + MASS).min(1.);
            }
            *x = if caught || next >= 1. { -1. } else { next };
        }
    }

    pub(super) fn tick(&mut self, dt: f32, head: f32, feeding: bool, trap: bool, caught: &mut f32) {
        let mut incoming = flux(head);
        if feeding && incoming > 0. {
            self.release(incoming, dt);
        }
        self.advect(dt, trap, caught);
        for (h, phase) in self.depth.iter_mut().zip(&mut self.drift) {
            let outgoing = flux(*h);
            let wet = (*h / 0.02).min(1.);
            *phase = (*phase + dt * CELLS_PER_SECOND * wet * velocity(*h)).fract();
            *h = (*h + dt * CELLS_PER_SECOND * (incoming - outgoing)).clamp(0., 1.);
            incoming = outgoing;
        }
    }

    pub(super) fn discharge(&self) -> f32 {
        flux(self.depth[SECTIONS - 1])
    }

    pub(super) fn value(&self, i: usize) -> f32 {
        match i {
            0..6 => self.depth[i],
            6..12 => self.drift[i - SECTIONS],
            12..28 => self.husks[i - 2 * SECTIONS],
            28 => self.feed,
            _ => 0.,
        }
    }

    pub(super) fn restore(data: &[f32]) -> Option<Self> {
        if data.len() != FIELDS || !data[..12].iter().copied().all(unit) {
            return None;
        }
        let (husks, feed) = data[12..].split_at(HUSKS);
        if !unit(feed[0]) || !husks.iter().all(|x| *x == -1. || (0. ..1.).contains(x)) {
            return None;
        }
        Some(Self {
            depth: data[..SECTIONS].try_into().ok()?,
            drift: data[SECTIONS..12].try_into().ok()?,
            husks: husks.try_into().ok()?,
            feed: feed[0],
        })
    }
}
