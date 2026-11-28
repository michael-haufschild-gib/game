use std::ops::{Add, Mul, Sub};
#[derive(Clone, Copy, Default)]
pub(crate) struct V {
    pub(crate) x: f32,
    pub(crate) y: f32,
}
impl V {
    pub(crate) const fn new(x: f32, y: f32) -> Self {
        Self { x, y }
    }
    pub(crate) fn square(self) -> f32 {
        self.x * self.x + self.y * self.y
    }
    pub(crate) fn dot(self, other: Self) -> f32 {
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
