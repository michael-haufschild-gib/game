//! Two kneeling bodies have four working hands. The hail collides with
//! the same moving brow and palm coordinates used to draw their outlines.

pub(super) type Point = [f32; 2];
pub(super) const JOINTS: usize = 14;
const fn between(a: Point, b: Point, t: f32) -> Point {
    [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

#[derive(Clone, Copy)]
pub(super) struct Company {
    pub joints: [Point; JOINTS],
    pub covered: f32,
}

impl Company {
    pub(super) fn pose(seam: f32, leave: f32, time: f32, recoil: Point) -> Self {
        let lift = (0.15 + seam * 0.78 + 0.075 * (time * 1.18).sin()) * (1.0 - leave * 0.79);
        let cover = smooth((leave - 0.16) / 0.67);
        let bare = 1.0 - cover;
        let shiver = 0.55 * (time * 3.4).sin() + recoil[1];
        let ear = [191.2, 98.2 + (1.9 + shiver) * bare];
        let wrist = between([178.5 - 1.6 * lift, 118.5], [ear[0] + 0.3, ear[1] - 5.3], cover);
        let knuckles = [wrist[0] + 0.55 * cover, wrist[1] + 0.42 * recoil[0]];
        let collar = [173.8 - 7.2 * lift, 101.2 - 10.2 * lift + 0.28 * recoil[0]];
        let brow = [collar[0] + 4.1, collar[1] - 6.9 + 1.1 * (1.0 - lift)];
        let shoulder = [194.3, ear[1] + 5.8];
        let bonnet = between([ear[0] - 4.8, ear[1] - 2.1 - 1.1 * (time * 0.8).cos()],
            [198.1, 117.2], smooth((cover - 0.58) / 0.42));
        Self { joints: [
            [164.2, 114.2], collar, brow, [165.0 - 4.8 * lift, 124.0], knuckles,
            [196.8, 115.9], shoulder, ear, [201.5, 125.9], bonnet,
            [161.4, 125.1], [201.2, 127.1], [172.0 + 4.9 * lift, 112.8 - 7.1 * cover],
            [189.8, 108.3 + 4.7 * cover],
        ], covered: cover }
    }

    pub(super) fn contact(&self, x: f32, before: f32, after: f32) -> Option<(usize, f32)> {
        let palm = self.joints[4];
        let heads = [self.joints[2], self.joints[7]];
        let reach = 1.15 + 4.65 * self.covered;
        let mut first = None;
        if (x - palm[0]).abs() < reach {
            hit(&mut first, 0, palm[1] - 0.6, before, after);
        }
        for (i, [cx, cy]) in heads.into_iter().enumerate() {
            let offset = (x - cx) / 4.1;
            if offset.abs() <= 1.0 {
                let hat = cy - 4.8 * (1.0 - offset * offset).sqrt();
                hit(&mut first, i + 1, hat, before, after);
            }
        }
        first
    }
}

fn hit(first: &mut Option<(usize, f32)>, id: usize, level: f32, before: f32, after: f32) {
    if before <= level && level <= after && first.is_none_or(|(_, current)| level < current) {
        *first = Some((id, level));
    }
}
fn smooth(value: f32) -> f32 {
    let u = value.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}
