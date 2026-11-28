use ninth_bell::physics::hearth::{
    hearth_height, hearth_pixels, hearth_read, hearth_reset, hearth_step, hearth_width,
};

fn image(slot: u32) -> Vec<u8> {
    let pointer = hearth_pixels(slot);
    assert!(!pointer.is_null());
    let bytes = (hearth_width() * hearth_height() * 4) as usize;
    // SAFETY: The hearth ABI owns this thread-local, fixed-size RGBA8 aperture.
    // Copy before calling any function that could change it on this thread.
    unsafe { std::slice::from_raw_parts(pointer, bytes) }.to_owned()
}

fn run(slot: u32, frames: usize, hz: u16, feed: f32, draft: f32) {
    for _ in 0..frames {
        hearth_step(slot, 1. / f32::from(hz), feed, draft);
    }
}

fn measured_light(pixels: &[u8]) -> [f64; 5] {
    let w = hearth_width() as usize;
    let h = hearth_height() as usize;
    let mut sum = [0.; 5];
    for (i, p) in pixels.chunks_exact(4).enumerate() {
        let energy = (54. * f64::from(p[0]) + 183. * f64::from(p[1]) + 19. * f64::from(p[2]))
            * f64::from(p[3])
            / (256. * 255. * 255.);
        let x = (i % w) as f64 / w as f64 + 0.5 / w as f64;
        let y = (i / w) as f64 / h as f64 + 0.5 / h as f64;
        for (v, basis) in sum.iter_mut().zip([1., x, y, x * x, y * y]) {
            *v += energy * basis;
        }
    }
    let x = sum[1] / sum[0];
    let y = sum[2] / sum[0];
    [
        sum[0] / (w * h) as f64,
        x,
        y,
        (2. * (sum[3] / sum[0] - x * x).sqrt()).min(0.5),
        (2. * (sum[4] / sum[0] - y * y).sqrt()).min(0.5),
    ]
}

#[test]
fn steady_fire_lights_the_actual_extent_and_centre_of_its_transparent_aperture() {
    hearth_reset(0, 223);
    let address = hearth_pixels(0);
    run(0, 108, 36, 0.87, 0.);
    let lit = image(0);
    let radiance = measured_light(&lit);
    assert!(radiance[0] > 0.008 && radiance[0] < 0.65);
    assert!(radiance[3] > 0.10 && radiance[4] > 0.12);
    for (i, expected) in radiance.iter().enumerate() {
        assert!((hearth_read(0, i as u32) - expected).abs() < 3e-5);
    }
    let pixels = lit.chunks_exact(4);
    assert!(pixels.clone().any(|p| p == [0, 0, 0, 0]));
    assert!(
        pixels
            .clone()
            .any(|p| p[3] > 12 && p[3] < 120 && p[0] > p[3] + 60)
    );
    assert!(
        pixels
            .clone()
            .filter(|p| p[3] == 0)
            .all(|p| p == [0, 0, 0, 0])
    );
    assert!(
        pixels
            .filter(|p| p[3] != 0)
            .all(|p| p[0] >= p[1] && p[1] >= p[2])
    );
    run(0, 8, 36, 0.87, 0.);
    assert_eq!(hearth_pixels(0), address);
    assert_ne!(
        image(0),
        lit,
        "Individual tongues must move under a steady charge"
    );
}

#[test]
fn a_closed_feed_leaves_residual_heat_then_a_still_dark_mouth_and_can_be_relit() {
    hearth_reset(0, 840);
    hearth_reset(1, 840);
    run(0, 108, 36, 0.29, 0.12);
    run(1, 108, 36, 1., 0.12);
    let lean = hearth_read(0, 0);
    assert!(lean > 0. && hearth_read(1, 0) > 2. * lean);
    assert!(
        hearth_read(1, 5) > hearth_read(0, 5),
        "A larger charge must carry more hot gas through the lip"
    );
    hearth_step(1, 1. / 36., 0., 0.12);
    assert!(hearth_read(1, 0) > 0. && hearth_read(1, 7) == 1.);
    run(1, 252, 36, 0., 0.12);
    assert_eq!(
        [hearth_read(1, 0), hearth_read(1, 5), hearth_read(1, 7)],
        [0.; 3]
    );
    assert!(image(1).iter().all(|byte| *byte == 0));
    let still = hearth_read(1, 6);
    run(1, 12, 36, 0., -1.);
    assert_eq!(hearth_read(1, 6), still);
    run(1, 72, 36, 0.7, 0.);
    assert!(hearth_read(1, 0) > lean && hearth_read(1, 6) > still);
    assert_eq!(
        hearth_read(0, 0),
        lean,
        "Stoking the other hearth cannot heat this mouth"
    );
}

#[test]
fn opposite_draughts_advect_the_packet_heat_and_its_measured_light_across_the_mouth() {
    hearth_reset(0, 842);
    hearth_reset(1, 842);
    run(0, 96, 36, 0.9, 0.);
    run(1, 96, 36, 0.9, 0.);
    assert_eq!(image(0), image(1));
    let start = hearth_read(0, 1);
    run(0, 66, 36, 0.9, -1.);
    run(1, 66, 36, 0.9, 1.);
    let left = measured_light(&image(0));
    let right = measured_light(&image(1));
    assert!(
        left[1] < start - 0.045 && right[1] > start + 0.045,
        "left {left:?}, start {start}, right {right:?}"
    );
    assert!(
        left[2] < 0.8 && right[2] < 0.8,
        "The hot gas must rise even in a cross-draught"
    );
    assert!(hearth_read(0, 5) > 0. && hearth_read(1, 5) > 0.);
}

#[test]
fn interrupted_frames_have_a_bounded_budget_and_equal_elapsed_simulation_repeats_the_seed() {
    for slot in 0..4 {
        hearth_reset(slot, 3478);
    }
    run(0, 72, 24, 0.83, -0.32);
    run(1, 432, 144, 0.83, -0.32);
    assert_eq!(image(0), image(1));
    assert_eq!(hearth_read(0, 5), hearth_read(1, 5));
    let first = hearth_read(2, 6);
    hearth_step(2, 900., 1., 0.);
    run(3, 6, 36, 1., 0.);
    assert_eq!(image(2), image(3));
    assert_eq!(hearth_read(2, 6) - first, 6.);
    let before = image(2);
    for (dt, feed, draft) in [
        (f32::NAN, 1., 0.),
        (-1., 1., 0.),
        (1., f32::INFINITY, 0.),
        (1., 0.5, f32::NAN),
    ] {
        hearth_step(2, dt, feed, draft);
    }
    assert_eq!(image(2), before);
    assert!(hearth_pixels(6).is_null());
    assert_eq!(hearth_read(u32::MAX, 0), 0.);
    hearth_reset(2, 3478);
    assert!(hearth_read(2, 6) > first + 6. && image(2).iter().all(|byte| *byte == 0));
}

#[test]
fn feeding_on_only_the_first_half_of_each_tick_still_heats_the_bed() {
    hearth_reset(0, 913);
    hearth_reset(1, 913);
    for _ in 0..94 {
        hearth_step(0, 1. / 72., 1., -0.2);
        assert_eq!(hearth_read(0, 7), 1.);
        hearth_step(0, 1. / 72., 0., -0.2);
        hearth_step(1, 1. / 36., 0.5, -0.2);
    }
    assert!(hearth_read(0, 0) > 0.01);
    assert_eq!(image(0), image(1));
}
