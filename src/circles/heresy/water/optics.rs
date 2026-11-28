const GLASS_TOP: f32 = 253.;
const WATER_INDEX: f32 = 1.333;
const MARKS: [(f32, f32); 2] = [(448., 382.), (458., 390.)];
pub(super) const RING: f32 = 0.66;
pub(super) const WEAR: f32 = 512.;

#[derive(Clone, Copy)]
pub(super) struct Image {
    pub(super) surface_x: f32,
    pub(super) apparent_y: f32,
    pub(super) lift: f32,
}

pub(super) fn surface(level: f32) -> f32 {
    394. - 79. * level
}

pub(super) fn images(level: f32, eye: f32) -> [Image; 2] {
    MARKS.map(|(x,y)| solve(x, y, surface(level), eye))
}

fn solve(x: f32, y: f32, line: f32, eye: f32) -> Image {
    let depth = (y - line).max(0.);
    if depth == 0. {
        return Image { surface_x: x, apparent_y: y, lift: 0. };
    }
    let air_height = line - GLASS_TOP;
    let span = (eye - x).abs();
    let air_rise_sq = air_height * air_height;
    let wet_rise_sq = depth * depth;
    let (mut low, mut high) = (0.,span);
    for _ in 0..14 {
        let wet = (low + high) * 0.5;
        let dry = span - wet;
        let wet_sq = wet*wet;
        let dry_sq = dry*dry;
        // Compare the squared sines across the interface. All runs are
        // nonnegative, including when the eye lies left of the inscription.
        if WATER_INDEX*WATER_INDEX*wet_sq*(air_rise_sq+dry_sq) > dry_sq*(wet_rise_sq+wet_sq) {
            high = wet;
        } else {
            low = wet;
        }
    }
    let wet = (low + high) * 0.5;
    let cos_air = air_height / air_height.hypot(span - wet);
    let apparent_depth = depth.hypot(wet) * cos_air / WATER_INDEX;
    Image {
        surface_x: x + wet * (eye - x).signum(),
        apparent_y: line + apparent_depth,
        lift: depth - apparent_depth,
    }
}
