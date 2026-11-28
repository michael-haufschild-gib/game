use super::{Actor, Kind, Mode, Span, terrain};
use crate::physics::surface::{body_displacement, shore_speed, surface_height};

const FLOAT_DRAFT: f32 = 26.;
const FULL_DRAFT: f32 = 48.;

#[derive(Clone, Copy)]
pub(in crate::physics::traverse) struct Immersion {
    x: f32,
    draft: f32,
    banks: (f32, f32),
}

impl Actor {
    pub(in crate::physics::traverse) fn apron(x: f32, limit: f32) -> Self {
        let mut a = Self::new(x, limit);
        a.front_water = true;
        if a.mode == Mode::Swim {
            let pool = terrain::sample(a.x);
            a.y = (a.line(pool) + FLOAT_DRAFT).min(pool.height(a.x));
            a.top = a.y;
        }
        a
    }

    pub(in crate::physics::traverse) fn line(&self, span: Span) -> f32 {
        if self.front_water && span.kind == Kind::Pool {
            span.water - surface_height(self.x)
        } else {
            span.water
        }
    }

    pub(in crate::physics::traverse) fn idle_aim(&self) -> f32 {
        if self.mode == Mode::Swim {
            let pool = terrain::sample(self.x);
            let shallow = self.line(pool) + FLOAT_DRAFT;
            let deep = pool.water + FULL_DRAFT;
            if self.y <= shallow { return pool.water + FLOAT_DRAFT + self.y - shallow; }
            if self.y < deep {
                return pool.water + FLOAT_DRAFT + (FULL_DRAFT - FLOAT_DRAFT) * (self.y - shallow) / (deep - shallow);
            }
        }
        self.y
    }

    pub(in crate::physics::traverse) fn immersion(&self) -> Option<Immersion> {
        if !self.front_water || matches!(self.mode, Mode::Idle | Mode::Walk | Mode::Run | Mode::Crawl) {
            return None;
        }
        let span = terrain::sample(self.x);
        if span.kind != Kind::Pool {
            return None;
        }
        let draft = (self.y - self.line(span)).clamp(0., FULL_DRAFT);
        Some(Immersion { x: self.x, draft, banks: (span.left, span.right) })
    }

    pub(super) fn float(&mut self, pool: Span, dt: f32) {
        let line = self.line(pool);
        let bed = pool.height(self.x);
        let aim = terrain::sample(self.target);
        let desired = if aim.kind == Kind::Pool {
            (self.target_y - aim.water).max(17.)
        } else {
            FLOAT_DRAFT
        };
        // A shallow aim is a draft. At full immersion a diver aims at a fixed
        // point above the bed; a passing surface wave no longer moves that mark.
        let deep = ((desired - FLOAT_DRAFT) / (FULL_DRAFT - FLOAT_DRAFT)).clamp(0., 1.);
        let target = (line + desired + (pool.water - line) * deep).min(bed - 3.);
        let draft = (self.y - line).clamp(0., FULL_DRAFT);
        let requested = (target - line).clamp(0., FULL_DRAFT);
        let buoyancy = 17. * (FLOAT_DRAFT - draft);
        let thrust = 17. * (requested - FLOAT_DRAFT);
        let submerged_aim = 14. * ((target - line - FULL_DRAFT).max(0.)
            - (self.y - line - FULL_DRAFT).max(0.) * deep);
        let lift = if self.front_water { shore_speed(self.x) * (1. - deep) } else { 0. };
        self.vy += (buoyancy + thrust + submerged_aim - 5.8 * (self.vy - lift)) * dt;
        self.y = (self.y + self.vy * dt).clamp((line - 2.).min(bed), bed);
        if self.y >= bed && self.vy > 0. {
            self.vy = 0.;
        }
        let vertical = ((desired - FLOAT_DRAFT).abs() / 14.).min(1.)
            * ((target - self.y).abs() / 14.).min(1.);
        self.swim_effort = (self.vx.abs() / 63.).max(vertical).min(1.);
        self.stroke = (self.stroke + dt * 5.6 * self.swim_effort) % std::f32::consts::TAU;
    }
}

pub(in crate::physics::traverse) fn displace(before: Option<Immersion>, after: Option<Immersion>) {
    let Some(center) = after.or(before) else { return };
    let old = before.map_or(0., |v| v.draft);
    let new = after.map_or(0., |v| v.draft);
    let dx = after.zip(before).map_or(0., |(b, a)| b.x - a.x);
    let surge = dx * (old + new) / (2. * FULL_DRAFT) * 0.24;
    body_displacement(center.x, center.banks, (new - old) * 0.17, surge);
}
