//! First arrivals and the dominant hard-end return in a branched wooden duct.
//! Lengths are metres of folded bore. Each open section accepts an area-weighted
//! share of incident energy. Wall absorption acts over the distance travelled.
use super::score::Score;
pub(super) const SPEED: f32 = 343.;
const LOSS: f32 = 0.0055;
#[derive(Clone, Copy)]
pub(super) struct Arrival {
    pub at: f32,
    pub energy: f32,
    pub port: usize,
    pub tone: u8,
    pub echo: bool,
    pub hz: f32,
}
pub(super) const fn pitch(tone: u8) -> f32 {
    match tone {
        1 => 165.,
        2 => 110.,
        _ => 133.,
    }
}
pub(super) fn selected(length: f32) -> f32 {
    SPEED / (4. * (length + 0.6 * 0.018))
}
fn response(length: f32, hz: f32) -> f32 {
    let ratio = hz / selected(length);
    1. / (1. + (10. * (ratio - ratio.recip())).powi(2))
}
struct Pipes {
    lengths: [f32; 2],
    areas: [f32; 2],
    stub: f32,
    source: usize,
    gain: f32,
}
impl Pipes {
    fn new(site: usize, s: Score, tone: u8) -> Self {
        let open = [1., 1.45];
        let (areas, stub) = match site {
            7 => ([f32::from(s.loft != 1), open[1]], s.loft != 2),
            10 => (
                [
                    f32::from(s.elbow == 2 && s.stop != 1),
                    open[1] * f32::from(s.elbow != 0),
                ],
                s.stop != 2,
            ),
            36 => ([0., f32::from(!s.felt)], false),
            54 => ([f32::from(s.lead == 2), f32::from(s.lead != 0)], !s.damper),
            _ => (open, false),
        };
        Self {
            lengths: if site == 63 { [24., 54.] } else { [19., 46.] },
            areas,
            stub: if stub { 62. } else { 0. },
            source: usize::from(tone == 1),
            gain: if site == 12 {
                response(s.length, pitch(tone))
            } else {
                1.
            },
        }
    }
    fn packet(&self, tone: u8, port: usize, len: f32, power: f32, echo: bool) -> Arrival {
        Arrival {
            at: len / SPEED,
            energy: (power * self.gain * (-LOSS * len).exp()).clamp(0., 1.),
            port,
            tone,
            echo,
            hz: pitch(tone),
        }
    }
    fn paths(&self, tone: u8) -> Vec<Arrival> {
        let source = self.source;
        let at_junction = tone == 0;
        let feed = if at_junction {
            0.
        } else {
            self.lengths[source] * 0.72
        };
        let total = self.areas.iter().sum::<f32>() + if self.stub > 0. { 0.85 } else { 0. };
        let entering = if at_junction || self.areas[source] == 0. {
            1.
        } else {
            0.5
        };
        let mut packets = Vec::with_capacity(4);
        for (port, &area) in self.areas.iter().enumerate() {
            if area == 0. {
                continue;
            }
            let local = port == source && !at_junction;
            let path = if local {
                self.lengths[port] - feed
            } else {
                feed + self.lengths[port]
            };
            let split = if local { 0.5 } else { entering * area / total };
            packets.push(self.packet(tone, port, path, split, false));
            if self.stub > 0. {
                let echo_len = feed + 2. * self.stub + self.lengths[port];
                packets.push(self.packet(
                    tone,
                    port,
                    echo_len,
                    entering * 0.85 * 0.91 * area / (total * total),
                    true,
                ));
            }
        }
        packets
    }
}
pub(super) fn pulse(site: usize, s: Score, tone: u8) -> Vec<Arrival> {
    Pipes::new(site, s, tone).paths(tone)
}
