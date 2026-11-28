use super::{
    boat::{CRADLE, HALF, Hull},
    sight,
};
pub(super) const TOW: u16 = 2200;
pub(super) const HAUL: u16 = 2201;
pub(super) const INK: u16 = 2202;
pub(super) const CHAIR: u16 = 2203;
pub(super) const BOARD: u16 = 2204;
pub(super) const APERTURE: u16 = 2205;
pub(super) const DESK: u16 = 2206;
#[derive(Clone, Copy)]
pub(super) struct Rig {
    pub(super) hull: Hull,
    pub(super) warp: f32,
    pub(super) tray: f32,
    pub(super) cargo: u8,
    pub(super) chair: f32,
    pub(super) board: f32,
    pub(super) phase: u8,
    pub(super) route: u8,
    pub(super) views: u8,
    pub(super) caught: bool,
    pub(super) handed: bool,
    pub(super) heard: [f32; 2],
}
impl Rig {
    pub(super) const fn new() -> Self {
        Self {
            hull: Hull::new(),
            warp: 0.,
            tray: 0.52,
            cargo: 0,
            chair: 0.50,
            board: 0.,
            phase: 0,
            route: 0,
            views: 0,
            caught: false,
            handed: false,
            heard: [0.; 2],
        }
    }
    pub(super) fn chute(self) -> bool {
        (self.hull.x - CRADLE).abs() < 35. && self.hull.vx.abs() < 24.
    }
    pub(super) fn board_touches(self) -> bool {
        let edge = self.hull.x + HALF;
        let end = 1038. - self.board * 18.;
        self.board > 0.80
            && (edge - end).abs() < 23.
            && (448. - self.hull.deck(edge)).abs() < 22.
            && self.hull.vx.abs() < 16.
    }
    pub(super) fn candidate(self) -> u8 {
        if self.cargo == 1 && self.chair < 0.32 {
            1
        } else if self.cargo == 2 && self.chair > 0.68 {
            2
        } else {
            0
        }
    }
    pub(super) fn set(&mut self, kind: u16, x: f32, y: f32) {
        match kind {
            TOW => self.warp = ((x - 667.) / 70.).clamp(0., 1.),
            HAUL => self.warp = ((x - 19.) / 44.).clamp(0., 1.),
            INK => self.tray = ((x - 750.) / 60.).clamp(0., 1.),
            CHAIR => self.chair = ((x - 820.) / 59.).clamp(0., 1.),
            BOARD => self.board = ((y - 381.) / 52.).clamp(0., 1.),
            _ => {}
        }
    }
    pub(super) fn land(&mut self, kind: u16) {
        if kind != INK {
            return;
        }
        self.caught = false;
        if self.cargo == 2 && !self.chute() {
            self.tray = 1.;
            self.caught = true;
            return;
        }
        self.cargo = if self.tray < 0.19 {
            1
        } else if self.tray > 0.83 && self.chute() {
            2
        } else {
            0
        };
        self.caught = self.cargo == 0 && self.tray > 0.83;
    }
    pub(super) fn inspect(&mut self, low: bool) {
        let eye = if low { sight::EAST } else { sight::WEST };
        let covered = sight::mask(eye, sight::OFFICER, self.hull) > 0.55;
        self.views |= 1 << (u8::from(low) * 2 + u8::from(covered));
    }
}
