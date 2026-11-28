use super::bore::Arrival;
use super::ports::ear;
use std::cell::RefCell;
const CAP: usize = 32;
#[derive(Clone, Copy, Default)]
struct Heard {
    scene: usize,
    port: usize,
    note: f32,
    energy: f32,
    echo: bool,
    tone: u8,
}
struct Earshot {
    seq: u32,
    ring: [Heard; CAP],
}
thread_local! {static SOUNDS:RefCell<Earshot>=const {RefCell::new(Earshot{seq:0,ring:[Heard{scene:0,port:0,note:0.,energy:0.,echo:false,tone:0};CAP]})};}
pub(super) fn send(scene: usize, a: Arrival) {
    SOUNDS.with_borrow_mut(|q| {
        q.seq = q.seq.wrapping_add(1);
        let ix = q.seq as usize % CAP;
        q.ring[ix] = Heard {
            scene,
            port: a.port,
            note: a.hz,
            energy: a.energy,
            echo: a.echo,
            tone: a.tone,
        };
    });
}
#[unsafe(no_mangle)]
pub extern "C" fn resonance_sequence() -> u32 {
    SOUNDS.with_borrow(|q| q.seq)
}
#[unsafe(no_mangle)]
pub extern "C" fn resonance_event(seq: u32, f: u32) -> f32 {
    SOUNDS.with_borrow(|q| {
        if seq == 0 || seq > q.seq || q.seq - seq >= CAP as u32 {
            return 0.;
        }
        let h = q.ring[seq as usize % CAP];
        match f {
            0 => h.tone.into(),
            1 => h.note,
            2 => h.energy,
            3 => h.scene as f32,
            4 => h.scene as f32 * 960. + ear(h.scene, h.port).x,
            5 => h.echo.into(),
            6 => h.port as f32,
            7 => ear(h.scene, h.port).y,
            _ => 0.,
        }
    })
}
