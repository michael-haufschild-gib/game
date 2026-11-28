use super::ice::{DECK, Sheets};

pub(super) const HOME: f32 = 676.;
pub(super) const FIRST: f32 = 773.;
pub(super) const FAR: f32 = 905.;

#[derive(Clone, Copy)]
pub(super) struct Yard {
    pub(super) sheets: Sheets,
    pub(super) tow: u8,
    pub(super) cover: bool,
    pub(super) sling: u8,
    pub(super) tension: f32,
    pub(super) salvage: u8,
    pub(super) route: u8,
    pub(super) glass: bool,
    pub(super) sledge: f32,
    pub(super) top: f32,
    pub(super) fall: f32,
    pub(super) stand: f32,
}
#[derive(Clone, Copy)]
pub(super) struct Foot {
    pub(super) x: f32,
    pub(super) y: f32,
    pub(super) mass: f32,
    pub(super) planted: bool,
}
impl Yard {
    pub(super) const fn new() -> Self {
        Self {
            sheets: Sheets {
                bend: [0.; 3],
                stress: [0.; 3],
                peaks: [729., 814., 884.],
                broken: false,
            },
            tow: 0,
            cover: false,
            sling: 0,
            tension: 0.,
            salvage: 0,
            route: 0,
            glass: false,
            sledge: HOME,
            top: DECK,
            fall: 0.,
            stand: HOME,
        }
    }
    pub(super) fn net(self) -> bool {
        self.sheets.broken && !self.cover
    }
    pub(super) fn lift(self) -> f32 {
        if self.sling == 2 { self.tension } else { 0. }
    }
    pub(super) fn guide(self) -> f32 {
        if self.net() && self.salvage < 2 {
            return self.stand;
        }
        [HOME, FIRST, FAR][usize::from(self.tow)]
    }
    pub(super) fn yield_rope(&mut self, guide_x: f32) {
        let stop = self.guide();
        let runner = if self.tow == 0 { HOME } else { FIRST - 10. };
        if (stop - guide_x).abs() > 12.
            || (self.sledge - runner).abs() > 8.
            || self.tow == 0 && self.top > DECK + 5.
        {
            return;
        }
        if self.route == 0 && (!self.net() || self.salvage >= 2) {
            self.tow = (self.tow + 1).min(2);
        }
    }
    pub(super) fn shoe(&mut self, clear: bool) {
        if clear
            && self.route == 0
            && (!self.sheets.broken || self.salvage == 2 && self.sledge < 750.)
        {
            self.cover = true;
        }
    }
    pub(super) fn unload(&mut self) {
        if self.net() && self.salvage == 1 {
            self.salvage = 2;
            self.tow = 0;
        }
    }
    fn pressure(self, foot: &Foot) -> (f32, f32) {
        if foot.planted && (foot.y - self.sheets.floor(foot.x, self.cover)).abs() < 7. {
            (foot.x, foot.mass)
        } else {
            (foot.x, 0.)
        }
    }
    pub(super) fn advance(&mut self, dt: f32, mara: &Foot, silvio: &Foot) -> (bool, bool) {
        let aided = Foot {
            mass: silvio.mass * (1. - 0.34 * self.lift()),
            ..*silvio
        };
        let on_floor = self.sheets.floor(self.sledge, self.cover);
        let runner = if (self.top - on_floor).abs() < 5. {
            0.93 * (1. - self.lift())
        } else {
            0.
        };
        self.sheets.load([
            self.pressure(mara),
            self.pressure(&aided),
            (self.sledge, runner),
        ]);
        let breakage = self.sheets.advance(dt, self.cover);
        if breakage {
            self.stand = silvio.x.clamp(HOME, FAR);
        }
        let crack = self.cart(dt, silvio);
        (breakage, crack)
    }
    pub(super) fn land(&mut self, silvio: &Foot) {
        if self.route != 0
            || self.tow != 2
            || !silvio.planted
            || silvio.x < FAR - 3.
            || self.sledge < FAR - 17.
        {
            return;
        }
        if self.cover {
            self.route = 1;
        } else if self.lift() > 0.74 {
            self.route = 2;
        }
    }
    pub(super) fn strain(self) -> f32 {
        let centre = self.sheets.stress[1];
        if self.net() || self.cover {
            return 0.;
        }
        centre
            .max(self.sheets.stress[0] * 0.66)
            .max(self.sheets.stress[2] * 0.61)
    }
    pub(super) fn focus(self) -> f32 {
        let f = self.sheets.stress;
        let index = if f[0] * 0.66 > f[1] && f[0] * 0.66 > f[2] * 0.61 {
            0
        } else if f[2] * 0.61 > f[1] {
            2
        } else {
            1
        };
        self.sheets.peaks[index]
    }
}
