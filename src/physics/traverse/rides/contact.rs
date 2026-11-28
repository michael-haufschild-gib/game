use super::{Deck, near};
use crate::physics::traverse::actor::{Actor, HAND_REACH, Mode, WALL_STEP};
use crate::physics::traverse::terrain::{self, Kind, Span};

impl Actor {
    pub(in crate::physics::traverse) fn sole_height(&self, x: f32) -> f32 {
        self.surface(x, true).height(x)
    }
    fn connected_ramp(&self, x: f32, deck: Deck) -> bool {
        if deck.contains(self.x) || (self.x-x).abs()>52. || deck.height(x)>terrain::sample(x).height(x)+1. {
            return false;
        }
        let dir = (x-self.x).signum();
        let edge = deck.edge(-dir);
        let before = edge-0.25*dir;
        (self.footing(before).height(before)-deck.height(edge)).abs()<=WALL_STEP
    }
    pub(super) fn on_top(&self, x: f32, deck: Deck) -> bool {
        deck.contains(x) && self.y <= deck.height(x) + WALL_STEP
    }
    pub(in crate::physics::traverse) fn footing(&self, x: f32) -> Span {
        self.surface(x, false)
    }
    fn surface(&self, x: f32, boot: bool) -> Span {
        let ground = terrain::walking(x,self.y);
        let Some(deck) = near(x).filter(|d| d.contains(x)) else {return ground;};
        let under_body = self.on_top(x, deck) && (deck.height(x) < ground.height(x) + 1. || self.behind_quay(deck));
        let under_boot = boot && (self.riding.is_some_and(|r| r.scene == deck.scene) || self.connected_ramp(x, deck));
        if under_body || under_boot {deck.as_span()} else {ground}
    }
    // The petition skiff passes behind a higher foreground platform.
    // On board, the gunwale remains underfoot until the passenger steps off.
    fn behind_quay(&self, deck: Deck) -> bool {
        deck.scene == 30 && self.riding.is_some_and(|old| old.scene == deck.scene)
    }
    pub(in crate::physics::traverse) fn saved_feet(&self) -> (f32, f32) {
        let Some(old) = self.riding else {
            return (self.x, self.y);
        };
        let Some(now) = near(old.x) else {
            return (self.x, self.y);
        };
        let x = now.carry_x(old,self.x);
        (x, self.y + now.height(x) - old.height(self.x))
    }
    pub(in crate::physics::traverse) fn recover_support(&mut self, support: Option<u32>, street: f32) {
        self.riding = near(self.x).filter(|d| {
            let gap = (self.y - d.height(self.x)).abs();
            let same = support.map_or(gap <= (self.y - street).abs(), |s| s == d.scene + 1);
            d.contains(self.x) && gap < 6. && same
        });
        if let Some(deck) = self.riding {
            self.y = deck.height(self.x);
            self.mode = Mode::Idle;
        }
    }
    fn approach_boarding_edge(&mut self) {
        if let Some((scene, offset)) = self.boarding
            && let Some(deck) = super::room(scene)
        {
            self.target = (deck.x + offset).clamp(super::super::MIN_X, self.limit);
            self.target_y = deck.height(self.target);
            if matches!(scene, 2 | 4)
                && let Some(entry) = super::landing::entry(scene, self.x, self.y)
            {
                self.target = entry;
                self.target_y = 423.;
            }
            // The wedding lift hangs beside a short fixed ladder. From below
            // its boards she must come out from under the car and use the rungs.
            if scene == 11 && ((deck.contains(self.x) && self.y > deck.y + WALL_STEP)
                || (self.y > deck.y + HAND_REACH && self.x > deck.edge(-1.)))
            {
                self.target = 11. * terrain::WIDTH + 443.;
                self.target_y = 346.;
            }
            if self.mode == Mode::Swim
                && deck.contains(self.x)
                && self.y > deck.height(self.x) + WALL_STEP
            {
                let outward = (self.x - deck.x).signum();
                self.target = deck.edge(outward) + outward * 2.;
            }
        }
    }

    pub(in crate::physics::traverse) fn follow_deck(&mut self, dt: f32) {
        self.approach_boarding_edge();
        let Some(old) = self.riding else {
            return;
        };
        let Some(now) = near(old.x) else {
            self.riding = None;
            return;
        };
        let dx = now.carry_x(old,self.x) - self.x;
        let idle = (self.target - self.x).abs() < 0.12;
        let old_y = old.height(self.x);
        self.x = (self.x + dx).clamp(super::super::MIN_X, self.limit);
        let rise = now.height(self.x) - old_y;
        self.y += rise;
        self.carrier_velocity = ((dx / dt).clamp(-200., 200.), (rise / dt).clamp(-160., 160.));
        if idle {
            self.target = self.x;
            self.target_y = self.y;
        }
        if matches!(self.mode, Mode::Hang | Mode::Climb) {
            self.anchor += dx;
            self.top = now.height(self.anchor);
        }
        self.riding = Some(now);
    }
    pub(in crate::physics::traverse) fn support_after_step(&mut self) {
        if matches!(self.mode, Mode::Hang | Mode::Climb) {
            return;
        }
        let previous = self.riding;
        self.riding = near(self.x).filter(|d| {
            d.contains(self.x)
                && (self.y - d.height(self.x)).abs() < 1.2
                && self.vy >= 0.
                && self.mode != Mode::Swim
        });
        if previous.is_some()
            && self.riding.is_none()
            && matches!(self.mode, Mode::Rise | Mode::Fall)
        {
            self.vx += self.carrier_velocity.0;
            self.vy += self.carrier_velocity.1.min(0.);
        }
    }
    pub(in crate::physics::traverse) fn crossing_rail(&mut self, next: f32) -> bool {
        let Some(d) = near(next) else {
            return false;
        };
        if d.contains(self.x) || !d.contains(next) {
            return false;
        }
        let lip = d.height(next);
        let rise = self.y - lip;
        // At the clerk's quay the still-open street drain runs under the
        // timbers. A deliberate deep stroke clears their end from below.
        if d.scene == 55 && self.mode == Mode::Swim && rise > 40. && self.target_y > lip + 40. {
            return false;
        }
        if rise <= WALL_STEP || rise > HAND_REACH {
            return false;
        }
        let dir = (next - self.x).signum();
        self.mode = Mode::Hang;
        self.anchor = d.edge(-dir);
        self.top = d.height(self.anchor);
        self.facing = dir;
        self.grip_age = 0.;
        self.vy = 0.;
        self.vx = 0.;
        self.riding = Some(d);
        true
    }
    pub(in crate::physics::traverse) fn wait_on_deck(&self, next: f32) -> bool {
        let Some(deck) = self.riding else {
            return false;
        };
        if !deck.underway || deck.contains(next) {
            return false;
        }
        let below = terrain::sample(next);
        let intended = terrain::sample(self.target);
        let swimming = intended.kind == Kind::Pool && self.target_y > intended.water + 8.;
        below.kind == Kind::Pool && !swimming
    }
}
