use super::board::{Board, Wash};
use super::path::{LAST, LIP, ORIGIN, ROOM, START, step_towards};

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Shift {
    pub(super) phase: u8,
    pub(super) x: f32,
    pub(super) pace: f32,
    pub(super) motion: f32,
    pub(super) board: Board,
    pub(super) offer: u8,
    pub(super) testing: bool,
    pub(super) foot: f32,
    pub(super) lifting: bool,
}
impl Shift {
    pub(super) const fn new() -> Self {
        Self {
            phase: 0,
            x: START,
            pace: 0.,
            motion: 0.,
            board: Board::ready(),
            offer: 0,
            testing: false,
            foot: 0.60,
            lifting: false,
        }
    }
    fn change(&mut self, phase: u8) {
        self.phase = phase;
        self.motion = 0.;
    }
    fn work(&mut self, dt: f32, rate: f32, to: u8) {
        self.motion = (self.motion + dt * rate).min(1.);
        if self.motion >= 1. {
            self.change(to);
        }
    }
    fn travel(&mut self, dt: f32, actor: f32, front: u32, to: f32, next: u8) {
        let edge = ((front.saturating_sub(42) + 1) as f32) * ROOM - 10.;
        let visible = (actor - ORIGIN + 420.).min(edge).min(to).max(self.x);
        step_towards(&mut self.x, &mut self.pace, visible, actor, dt);
        if self.x >= to {
            self.change(next);
        }
    }
    pub(super) fn touch(&mut self) {
        if self.phase == 4 {
            self.testing = true;
        }
    }
    fn try_foot(&mut self, dt: f32, w: Wash) {
        let b = &mut self.board;
        if b.attempts == 0 || b.seated(w) > 0.83 {
            self.testing = true;
        }
        let weight = if self.testing { 1. } else { 0. };
        b.toe += (weight - b.toe).clamp(-dt * 2.2, dt * 0.93);
        b.load(dt, w);
        if !self.testing || b.toe < 0.90 {
            return;
        }
        if b.end() > w.level() - 0.5 {
            b.attempts = 1;
            self.testing = false;
        } else if w.secured && b.seated(w) > 0.78 && b.angle < 0.087 && b.speed.abs() < 0.12 {
            self.offer = if b.stain > 0.25 { 2 } else { 1 };
            self.change(5);
        }
    }
    fn gather(&mut self, dt: f32, w: Wash) {
        if self.lifting {
            self.foot = (self.foot + dt * (0.72 + w.grit * 0.25)).min(1.);
            if self.foot == 1. {
                self.lifting = false;
            }
        } else {
            self.foot = (self.foot - dt * 0.31).max(0.);
            if 431. - self.foot * 30. >= w.level() + 1. {
                self.lifting = true;
            }
        }
    }
    pub(super) fn tick(&mut self, dt: f32, actor: f32, front: u32, delivered: bool, w: Wash) {
        if self.phase < 5 && (actor - ORIGIN - LIP).abs() < 760. {
            self.gather(dt, w);
        }
        match self.phase {
            0 if front >= 43 && delivered && (actor - ORIGIN - START).abs() < 240. => {
                self.change(1)
            }
            1 => self.work(dt, 0.86, 2),
            2 => self.travel(dt, actor, front, LIP, 3),
            3 => self.work(dt, 0.74, 4),
            4 => self.try_foot(dt, w),
            5 => {
                step_towards(&mut self.x, &mut self.pace, LIP + 46., actor, dt);
                self.work(dt, 0.29, 6);
            }
            6 => self.travel(dt, actor, front, LAST, 7),
            7 => self.work(dt, 0.60, 8),
            8 if (actor - ORIGIN - LAST).abs() < 180. => {
                self.motion = (self.motion + dt * 0.58).min(1.)
            }
            _ => {}
        }
    }
}
