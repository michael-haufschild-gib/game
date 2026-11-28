use std::ops::{Add, Mul, Sub};
#[derive(Clone, Copy, Default)]
pub(super) struct V {
    pub(super) x: f32,
    pub(super) y: f32,
}
impl V {
    pub(super) const fn new(x: f32, y: f32) -> Self {
        Self { x, y }
    }
    pub(super) fn square(self) -> f32 {
        self.x * self.x + self.y * self.y
    }
    pub(super) fn dot(self, other: Self) -> f32 {
        self.x * other.x + self.y * other.y
    }
}
impl Add for V {
    type Output = Self;
    fn add(self, rhs: Self) -> Self {
        Self::new(self.x + rhs.x, self.y + rhs.y)
    }
}
impl Sub for V {
    type Output = Self;
    fn sub(self, rhs: Self) -> Self {
        Self::new(self.x - rhs.x, self.y - rhs.y)
    }
}
impl Mul<f32> for V {
    type Output = Self;
    fn mul(self, v: f32) -> Self {
        Self::new(self.x * v, self.y * v)
    }
}
