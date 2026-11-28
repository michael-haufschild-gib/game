use super::bore::{Arrival, pulse};
use super::score::Score;
#[derive(Clone, Copy, Default)]
struct Tooth {
    time: f32,
    energy: f32,
    reflected: bool,
}
#[derive(Clone, Copy, Default)]
struct Rake {
    hits: u8,
    echoes: u8,
    peak: f32,
    first: f32,
    last: f32,
    tone: u8,
    scratches: [Tooth; 6],
}
impl Rake {
    fn mark(&mut self, a: Arrival) {
        if self.hits == 0 {
            self.first = a.at;
        }
        if let Some(mark) = self.scratches.get_mut(usize::from(self.hits)) {
            *mark = Tooth {
                time: a.at,
                energy: a.energy,
                reflected: a.echo,
            };
        }
        self.hits += 1;
        self.echoes += u8::from(a.echo);
        self.peak = self.peak.max(a.energy);
        self.last = a.at;
        self.tone = a.tone;
    }
    fn get(self, field: u32, now: f32) -> f32 {
        match field {
            0 => self.hits.into(),
            1 => self.echoes.into(),
            2 => self.peak,
            3 => self.first,
            4 => self.last,
            5 => self.tone.into(),
            6 => self.peak * (-9. * (now - self.last)).exp(),
            7 => now,
            _ => 0.,
        }
    }
}
#[derive(Default)]
pub(super) struct Trial {
    pending: Vec<Arrival>,
    at: usize,
    time: f32,
    rakes: [Rake; 2],
    tone: u8,
    finished: bool,
    started: bool,
    issued: Score,
}
impl Trial {
    pub(super) fn card(&self, field: u32) -> f32 {
        if !self.finished {
            return 0.;
        }
        match field {
            0 => f32::from(self.tone + 1),
            1 => self.issued.packed() as f32,
            2 => self.issued.length,
            _ => 0.,
        }
    }

    pub(super) fn stroke(&self, port: u32, mark: u32, field: u32) -> f32 {
        let Some(tooth) = self
            .rakes
            .get(port as usize)
            .and_then(|r| r.scratches.get(mark as usize))
        else {
            return 0.;
        };
        match field {
            0 => tooth.time,
            1 => tooth.energy,
            2 => tooth.reflected.into(),
            _ => 0.,
        }
    }
    pub(super) fn play(&mut self, site: usize, s: Score, tone: u8, npulses: u8) {
        *self = Self {
            tone,
            started: true,
            issued: s,
            ..Self::default()
        };
        let rays = pulse(site, s, tone);
        for i in 0..npulses {
            let delay = [0., 0.20, 0.54][usize::from(i)];
            self.pending.extend(rays.iter().copied().map(|mut a| {
                a.at += delay;
                a
            }));
        }
        self.pending.sort_by(|a, b| a.at.total_cmp(&b.at));
    }
    pub(super) fn tick(&mut self, dt: f32, send: impl Fn(Arrival)) -> bool {
        if !self.started {
            return false;
        }
        self.time += dt;
        while let Some(&a) = self.pending.get(self.at) {
            if a.at > self.time {
                break;
            }
            if a.energy >= 0.002 {
                self.rakes[a.port].mark(a);
                send(a);
            }
            self.at += 1;
        }
        let end = !self.finished && self.at == self.pending.len();
        self.finished |= end;
        end
    }
    pub(super) fn get(&self, port: u32, f: u32) -> f32 {
        self.rakes
            .get(port as usize)
            .map_or(0., |r| r.get(f, self.time))
    }
    pub(super) fn judge(&self, site: usize, s: &mut Score) -> u8 {
        let [blue, gallery] = self.rakes;
        let stamp = match site {
            7 if gallery.echoes > 0 && gallery.hits > 1 => 1,
            7 if blue.hits == 1 && gallery.hits == 1 => 2,
            10 if self.direct_pair() && self.tone == 2 && blue.first < gallery.first => 4,
            10 if self.direct_pair() && self.tone == 1 && gallery.first < blue.first => 8,
            12 if self.tone == 2 && blue.peak > 0.32 => 16,
            12 if self.tone == 1 && gallery.peak > 0.32 => 32,
            _ => 0,
        };
        s.marks |= stamp;
        if site == 54 && self.rehearsed(s) {
            s.rehearsed = true;
            return 14;
        }
        if site == 63 && blue.hits > 0 && gallery.hits > 0 {
            s.played = true;
            return 15;
        }
        if site == 36 && gallery.hits == 0 {
            return 11;
        }
        stamp
    }
    fn direct_pair(&self) -> bool {
        self.rakes.iter().all(|r| r.hits > 0 && r.echoes == 0)
    }
    fn rehearsed(&self, s: &Score) -> bool {
        let hits = if s.choice == 1 { 3 } else { 1 };
        s.choice > 0
            && s.choice == self.issued.choice
            && s.lead == 2
            && s.damper
            && self.issued.lead == 2
            && self.issued.damper
            && self.rakes.iter().all(|r| r.hits == hits && r.echoes == 0)
    }
}
