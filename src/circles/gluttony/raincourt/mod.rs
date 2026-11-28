//! Hail in the third-circle gallery belongs to the far muddy bank. Impacts
//! on its water enter the rear reach independently of the canal under Mara.
mod people;
mod stones;
use people::{Company, JOINTS};
use std::cell::RefCell;
use stones::{Landing, Seed, Stone};

const COUNT: usize = 76;
const DT: f32 = 1.0 / 90.0;
const BANK_X: f32 = 14.0 * 960.0 + 270.0;
struct Court {
    drops: [Stone; COUNT],
    paper: [[f32; 4]; COUNT],
    people: Company,
    recoil: [f32; 2],
    impacts: [u32; 4],
    time: f32,
    remainder: f32,
}

impl Court {
    fn new(seam: f32, leave: f32) -> Self {
        let mut seed = Seed::new();
        let drops = std::array::from_fn(|_| Stone::born(&mut seed));
        Self { paper: drops.map(Stone::print), drops,
            people: Company::pose(seam, leave, 0.0, [0.0; 2]), recoil: [0.0; 2],
            impacts: [0; 4], time: 0.0, remainder: 0.0 }
    }

    fn step(&mut self, seconds: f32, seam: f32, leave: f32) {
        self.remainder += seconds.min(0.15);
        while self.remainder + f32::EPSILON >= DT {
            self.remainder = (self.remainder - DT).max(0.0);
            self.time += DT;
            for value in &mut self.recoil { *value *= 1.0 - 5.1 * DT; }
            self.people = Company::pose(seam, leave, self.time, self.recoil);
            self.fall();
        }
    }

    fn fall(&mut self) {
        for (i, drop) in self.drops.iter_mut().enumerate() {
            match drop.step(&self.people, DT) {
                Some(Landing::Water(x, z, force)) => {
                    crate::physics::surface::river::river_press(BANK_X + x, z, force);
                    self.impacts[3] = self.impacts[3].saturating_add(1);
                }
                Some(Landing::Skin(who)) => {
                    self.impacts[who] = self.impacts[who].saturating_add(1);
                    let actor = usize::from(who == 2);
                    self.recoil[actor] = (self.recoil[actor] + 0.86).min(2.7);
                }
                None => {}
            }
            self.paper[i] = drop.print();
        }
    }
}
thread_local! { static COURT: RefCell<Court> = RefCell::new(Court::new(0.0, 0.0)); }

#[unsafe(no_mangle)]
pub extern "C" fn raincourt_reset(seam: f32, leave: f32) {
    if seam.is_finite() && leave.is_finite() {
        COURT.with_borrow_mut(|c| *c = Court::new(seam.clamp(0., 1.), leave.clamp(0., 1.)));
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn raincourt_tick(dt: f32, seam: f32, leave: f32) {
    if dt.is_finite() && dt > 0. && seam.is_finite() && leave.is_finite() {
        COURT.with_borrow_mut(|c| c.step(dt, seam.clamp(0., 1.), leave.clamp(0., 1.)));
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn raincourt_stones() -> *const f32 {
    COURT.with_borrow(|c| c.paper.as_ptr().cast())
}
#[unsafe(no_mangle)]
pub extern "C" fn raincourt_count() -> usize { COUNT }

#[unsafe(no_mangle)]
pub extern "C" fn raincourt_joints() -> *const f32 {
    COURT.with_borrow(|c| c.people.joints.as_ptr().cast())
}
#[unsafe(no_mangle)]
pub extern "C" fn raincourt_bones() -> usize { JOINTS }

#[unsafe(no_mangle)]
pub extern "C" fn raincourt_hits(target: u32) -> u32 {
    COURT.with_borrow(|c| c.impacts.get(target as usize).copied().unwrap_or(0))
}

#[cfg(test)]
mod tests;
