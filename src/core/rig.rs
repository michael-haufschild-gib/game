//! Shared constraints for flies, paint frames and fulcrums.
use crate::core::props::{Point, Pose, Prop};

#[derive(Clone, Copy, Default)]
pub(crate) struct Grip(Option<(u32, Point)>);

impl Grip {
    pub(crate) fn grab(&mut self, id: i32, prop: Option<Prop>) {
        if let Some(item) = prop
            && item.interactive
            && self.0.is_none()
        {
            self.0 = Some((id as u32, item.at));
        }
    }

    pub(crate) fn move_to(&mut self, to: Point) {
        if let Some((_, pt)) = &mut self.0 {
            *pt = Point::new(to.x.clamp(200.0, 760.0), to.y.clamp(145.0, 435.0));
        }
    }

    pub(crate) fn idle(&self) -> bool {
        self.0.is_none()
    }

    pub(crate) fn take(&mut self) -> Option<(u32, Point)> {
        self.0.take()
    }

    pub(crate) fn at(&self, id: u32) -> Option<Point> {
        self.0.filter(|(held, _)| *held == id).map(|(_, pt)| pt)
    }

    pub(crate) fn constrained(&self, id: u32, mut prop: Prop) -> Prop {
        if self.at(id).is_some() {
            prop.pose = Pose::Held;
        }
        prop
    }

    pub(crate) fn show(&self, id: u32, mut prop: Prop) -> Prop {
        if let Some(point) = self.at(id) {
            prop.pose = Pose::Held;
            prop.at = point;
        }
        prop
    }
}

#[derive(Default)]
pub(crate) struct Travel {
    pub(crate) position: f32,
    velocity: f32,
}

impl Travel {
    pub(crate) fn at(position: f32) -> Self {
        Self {
            position,
            velocity: 0.0,
        }
    }

    pub(crate) fn tick(&mut self, dt: f32, equilibrium: f32) {
        self.velocity += ((equilibrium - self.position) * 32.0 - self.velocity * 8.0) * dt;
        let next = self.position + self.velocity * dt;
        self.position = next.clamp(0.0, 1.0);
        if next != self.position {
            self.velocity = 0.0;
        }
    }
}

pub(crate) fn nearest(at: Point, targets: &[Point], radius: f32) -> Option<usize> {
    targets
        .iter()
        .enumerate()
        .map(|(i, point)| (i, point.distance(at)))
        .filter(|(_, distance)| *distance <= radius)
        .min_by(|a, b| a.1.total_cmp(&b.1))
        .map(|(i, _)| i)
}
