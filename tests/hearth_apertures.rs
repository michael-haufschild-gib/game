use ninth_bell::physics::hearth::{hearth_install, hearth_pixels, hearth_read, hearth_reset, hearth_step};

#[test]
fn each_fitting_screens_the_same_independently_burning_charge() {
    // Gas is copied directly from the Wasm-facing texture. This independent
    // integral checks the support and radiance actually visible through each mask.
    let masks = include_bytes!("../src/physics/hearth/mouths.bin");
    for slot in 0..5 {
        hearth_install(slot, 447);
        hearth_reset(5, 447);
        for _ in 0..60 {
            hearth_step(slot, 1. / 30., 0.91, -0.23);
            hearth_step(5, 1. / 30., 0.91, -0.23);
        }
        let pixels = |fire| {
            // SAFETY: both emitters are live on this thread, with 40 × 48 RGBA8 pixels.
            unsafe { std::slice::from_raw_parts(hearth_pixels(fire), 40 * 48 * 4).to_owned() }
        };
        let lit = pixels(slot);
        assert_eq!(lit, pixels(5));
        let mut energy = [0.; 3];
        let begin = slot as usize * 40 * 48;
        for (i, p) in lit.chunks_exact(4).enumerate() {
            let weight = (54. * f64::from(p[0]) + 183. * f64::from(p[1]) + 19. * f64::from(p[2]))
                * f64::from(p[3]) * f64::from(masks[begin + i]) / (256. * 255. * 255. * 255.);
            energy[0] += weight;
            energy[1] += weight * ((i % 40) as f64 + 0.5) / 40.;
            energy[2] += weight * ((i / 40) as f64 + 0.5) / 48.;
        }
        assert!(hearth_read(slot, 0) < hearth_read(slot, 8));
        assert_eq!(hearth_read(slot, 8), hearth_read(5, 0));
        assert!((hearth_read(slot, 0) - energy[0] / (40. * 48.)).abs() < 1e-5);
        for (field, value) in [energy[1], energy[2]].into_iter().enumerate() {
            assert!((hearth_read(slot, field as u32 + 1) - value / energy[0]).abs() < 1e-5);
        }
        assert_eq!(hearth_read(slot, 5), hearth_read(5, 5), "the grate cannot cool gas behind it");
    }
}
