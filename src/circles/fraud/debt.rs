use super::stock::{Stock::*, flag, p, span};
use crate::{
    core::checkpoint::{slot, unit},
    core::machine::{Handle, Work},
    core::props::{Point, Prop},
    core::rig::nearest,
};
const SPOTS: [Point; 3] = [p(441., 375.), p(564., 375.), p(358., 405.)];
#[derive(Clone)]
pub(super) struct Debt {
    spacer: u8,
    pack: f32,
    stop: f32,
    stroke: f32,
    trial: [f32; 2],
    gauged: bool,
    print: bool,
    out: bool,
}
impl Default for Debt {
    fn default() -> Self {
        Self {
            spacer: 1,
            pack: 0.12,
            stop: 0.18,
            stroke: 0.,
            trial: [0.; 2],
            gauged: false,
            print: false,
            out: false,
        }
    }
}
impl Debt {
    fn heights(&self) -> [f32; 2] {
        [
            0.29 + 0.27 * f32::from(self.spacer == 1),
            0.14 + self.pack * 0.27 + 0.27 * f32::from(self.spacer == 2),
        ]
    }
    fn depth(&self) -> [f32; 2] {
        self.heights()
            .map(|h| (h + 0.94 * self.stroke - (0.55 + 0.52 * self.stop)).clamp(0., 1.))
    }
    fn square(&self) -> bool {
        let [a, b] = self.heights();
        (a - b).abs() < 0.035
    }
    fn pull(&mut self, x: f32) {
        let former = self.stroke;
        self.stroke = x;
        let pressure = self.depth();
        if self.stroke >= 0.97 && former < 0.97 {
            self.trial = pressure;
            self.print =
                self.gauged && self.square() && pressure.iter().all(|v| (0.29..=0.38).contains(v));
        }
    }
}
impl Work<9> for Debt {
    const COUNT: u32 = 11;
    fn item(&self, id: u32) -> Option<Prop> {
        let free = !self.out;
        Some(match id {
            0 => Spacer.at(
                self.spacer
                    .checked_sub(1)
                    .map_or(SPOTS[2], |n| SPOTS[usize::from(n)]),
                self.spacer == 3,
                free,
            ),
            1 => Packing.at(p(508., 396. - 40. * self.pack), false, free),
            2 => Strip.at(p(603., 389.), self.gauged, free),
            3 => Stop.at(p(383. + 114. * self.stop, 331.), false, free),
            4 => Lever.at(p(657., 328. + 77. * self.stroke), false, free),
            5 => PressProof.at(p(613., 365.), self.print, self.print && free),
            6..=8 => RegisterPin.at(SPOTS[(id - 6) as usize], false, false),
            9 | 10 => {
                let n = (id - 9) as usize;
                Bed.at(
                    p(443. + 121. * n as f32, 358. - self.heights()[n] * 32.),
                    false,
                    false,
                )
            }
            _ => return None,
        })
    }
    fn handle(&self, id: u32) -> Handle {
        match id {
            0 => Handle::Loose,
            1 | 3 | 4 => Handle::Rail,
            _ => Handle::Touch,
        }
    }
    fn lift(&mut self, id: u32) {
        if id == 0 {
            self.spacer = 0;
            self.gauged = false;
            self.print = false;
        }
    }
    fn move_to(&mut self, id: u32, at: Point) {
        match id {
            1 => {
                self.pack = span(396. - at.y, 0., 40.);
                self.gauged = false;
                self.print = false;
            }
            3 => {
                self.stop = span(at.x, 383., 497.);
                self.print = false;
            }
            4 => self.pull(span(at.y, 328., 405.)),
            _ => {}
        }
    }
    fn place(&mut self, id: u32, at: Point) {
        if id == 0 {
            self.spacer = nearest(at, &SPOTS, 28.).map_or(3, |n| n as u8 + 1);
        }
    }
    fn touch(&mut self, id: u32) {
        if id == 2 {
            self.gauged = self.square();
            self.trial = self.heights();
        }
        if id == 5 {
            self.out = true;
        }
    }
    fn meter(&self, field: u32) -> f32 {
        let [a, b] = self.depth();
        match field {
            0 => f32::from(self.print),
            3 => f32::from(self.out),
            4 => a,
            5 => b,
            7 => self.trial[0],
            8 => self.trial[1],
            9 => self.stop,
            10 => self.stroke,
            _ => 0.,
        }
    }
    fn save(&self) -> [f32; 9] {
        [
            f32::from(self.spacer),
            self.pack,
            self.stop,
            self.stroke,
            self.trial[0],
            self.trial[1],
            f32::from(self.gauged),
            f32::from(self.print),
            f32::from(self.out),
        ]
    }
    fn read([spacer, pack, stop, stroke, a, b, g, pi, end]: [f32; 9]) -> Option<Self> {
        let out = Self {
            spacer: slot(spacer, 3)?,
            pack,
            stop,
            stroke,
            trial: [a, b],
            gauged: flag(g)?,
            print: flag(pi)?,
            out: flag(end)?,
        };
        ([pack, stop, stroke, a, b].into_iter().all(unit)
            && (!out.gauged || out.square())
            && (!out.print || out.gauged)
            && (!out.out || out.print))
            .then_some(out)
    }
}
