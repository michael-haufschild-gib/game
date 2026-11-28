use super::race::{DRAWER, JAM, Knock, PAID, Piece, REJECT, Tongue};
use crate::core::props::Point;

#[derive(Clone, Copy)]
pub(super) struct Office {
    pub(super) opened: bool,
    pub(super) rounds: [Piece; 2],
    pub(super) tongue: Tongue,
    pub(super) pad: u8,
    pub(super) evidence: u8,
    pub(super) account: bool,
    pub(super) ending: u8,
    pub(super) hood: bool,
    pub(super) flame: f32,
    pub(super) lamp_bay: u8,
    pub(super) departing: f32,
    pub(super) landing: bool,
    pub(super) downstream: f32,
    pub(super) lit: bool,
    pub(super) unbuckled: f32,
    pub(super) step_down: f32,
    pub(super) count: u32,
    pub(super) event: Knock,
    pub(super) wood: f32,
    pub(super) metal: f32,
    pub(super) reject: f32,
}
impl Office {
    pub(super) const fn new() -> Self {
        Self {
            opened: false,
            rounds: [Piece::home(); 2],
            tongue: Tongue::new(),
            pad: 0,
            evidence: 0,
            account: false,
            ending: 0,
            hood: false,
            flame: 1.,
            lamp_bay: 0,
            departing: 0.,
            landing: false,
            downstream: 0.,
            lit: false,
            unbuckled: 0.,
            step_down: 0.,
            count: 0,
            event: Knock {
                voice: 0,
                force: 0.,
                at: 0.,
            },
            wood: 0.,
            metal: 0.,
            reject: 0.,
        }
    }
    pub(super) fn occupied(self) -> bool {
        self.rounds.into_iter().any(Piece::running)
    }
    pub(super) fn moving(self) -> bool {
        let bodies = (self.account && self.unbuckled < 1.)
            || (self.ending > 0 && self.departing < 1.)
            || (self.lit && self.step_down < 1.);
        self.occupied() || bodies
    }
    fn strike(&mut self, event: Knock, i: usize) {
        self.count = self.count.wrapping_add(1);
        self.event = event;
        if event.voice == 1 {
            self.wood = event.force;
            return;
        }
        if self.rounds[i].state == REJECT {
            self.reject = event.force;
            self.evidence |= 4;
            return;
        }
        self.metal = event.force;
        if i != 0 {
            return;
        }
        if self.rounds[0].wood == 2 && self.pad != 2 {
            self.evidence |= 1;
        }
        if self.rounds[0].wood == 1 && self.pad == 2 {
            self.evidence |= 2;
        }
    }
    pub(super) fn step(&mut self, dt: f32, carried: Option<Point>) {
        if self.account {
            self.unbuckled = (self.unbuckled + dt * 0.55).min(1.);
        }
        if self.lit {
            self.step_down = (self.step_down + dt * 0.16).min(1.);
        }
        let mut loaded = false;
        self.wood *= (-dt * 4.8).exp();
        self.metal *= (-dt * 3.7).exp();
        self.reject *= (-dt * 4.1).exp();
        for i in 0..2 {
            let sound = self.rounds[i].roll(i, &mut self.tongue, self.pad, dt);
            loaded |= self.rounds[i].loads();
            if sound.voice != 0 {
                self.strike(sound, i);
            }
        }
        if !loaded {
            self.tongue.rest(dt);
        }
        if self.rounds.iter().any(|r| r.state == JAM) {
            self.evidence |= 8;
        }
        if self.ending > 0 {
            self.departing = (self.departing + dt * 0.28).min(1.);
        }
        if let Some(at) = carried
            && (130. ..188.).contains(&at.x)
            && !self.hood
        {
            self.flame = (self.flame - 1.85 * dt).max(0.);
        }
    }
    pub(super) fn offer(&mut self, which: u8) {
        if !self.account || self.ending != 0 {
            return;
        }
        match which {
            1 if self.rounds[0].state == DRAWER => {
                self.ending = 1;
                self.rounds[0].state = PAID;
            }
            2 if self.hood && self.flame > 0.45 => self.ending = 2,
            _ => {}
        }
    }
    pub(super) fn lamp(&mut self, at: Point) {
        let bays = super::fittings::LAMP_BAYS;
        self.lamp_bay = bays
            .iter()
            .enumerate()
            .min_by(|(_, a), (_, b)| a.distance(at).total_cmp(&b.distance(at)))
            .map_or(0, |(i, _)| i as u8);

        if at.distance(super::fittings::PILOT) < 16. {
            self.flame = 1.;
        }
        if at.distance(super::fittings::PALM) < 18. {
            self.offer(2);
        }
    }
    pub(super) fn account(&mut self) {
        if self.evidence & 3 == 3 && self.rounds[0].state == DRAWER {
            self.account = true;
        }
    }
}
