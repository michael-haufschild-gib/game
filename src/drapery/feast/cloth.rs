use super::{
    COLS, COUNT, STEP, V,
    loading::{Film, Finger, Rain},
    stitch::Stitch,
};
use crate::drapery::mesh::{Node, Seam};

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum Pin {
    Wall,
    Runner,
}
impl Pin {
    pub(super) const fn rest_rect(self) -> (f32, f32, f32) {
        match self {
            Self::Wall => (370.0, 85.0, 70.0),
            Self::Runner => (450.0, 71.0, 64.0),
        }
    }
    pub(super) fn shift(self, rail: f32) -> f32 {
        if self == Self::Runner {
            rail - 452.0
        } else {
            0.0
        }
    }
    fn contact(self) -> Stitch {
        match self {
            Self::Wall => Stitch::from_uv(80.0 / 85.0, 44.0 / 70.0),
            Self::Runner => Stitch::from_uv(2.0 / 71.0, 23.0 / 64.0),
        }
    }
}
pub(super) struct Cloth {
    pin: Pin,
    stitch: Stitch,
    nodes: [Node; COUNT],
    yarn: Vec<Seam>,
    film: Film,
    rail: f32,
    pub(super) packed: [f32; COUNT * 2],
}
impl Cloth {
    pub(super) const fn water(&self) -> &[f32; COUNT] {
        &self.film.wet
    }
    pub(super) fn cut(pin: Pin, rail: f32) -> Self {
        let (x, width, height) = pin.rest_rect();
        let offset = V::new(pin.shift(rail), 0.0);
        let nodes = std::array::from_fn(|i| {
            let u = (i % COLS) as f32 / (COLS - 1) as f32;
            let v = (i / COLS) as f32 / (COLS - 1) as f32;
            let mut n = Node::placed(V::new(x + u * width, 233.0 + v * height), i < 2 * COLS);
            n.at = n.at + offset;
            n.previous = n.at;
            n
        });
        let yarn = Seam::rectangle(COLS, &nodes, 0.026);
        let mut cloth = Self {
            pin,
            nodes,
            yarn,
            rail,
            stitch: pin.contact(),
            film: Film::clean(),
            packed: [0.0; COUNT * 2],
        };
        cloth.present(rail);
        cloth
    }
    pub(super) fn present(&mut self, rail: f32) {
        let shift = V::new(self.pin.shift(rail), 0.0);
        let mut points = std::array::from_fn(|i| {
            let node = &self.nodes[i];
            if node.mobile() {
                node.at
            } else {
                node.rest + shift
            }
        });
        // Even a render between two fixed steps must meet its live rivet.
        if self.pin == Pin::Runner {
            self.stitch.register(&mut points, V::new(rail, 256.0));
        }
        for (pair, p) in self.packed.chunks_exact_mut(2).zip(points) {
            pair.copy_from_slice(&[p.x, p.y]);
        }
    }
    fn integrate(&mut self, rail: f32, quiet: bool) {
        let shift = V::new(self.pin.shift(rail), 0.0);
        let carried = V::new(self.pin.shift(rail) - self.pin.shift(self.rail), 0.0);
        for (i, node) in self.nodes.iter_mut().enumerate() {
            let home = node.rest + shift;
            if !node.mobile() {
                node.at = home;
                node.previous = home;
                continue;
            }
            let water = self.film.wet[i];
            let velocity = if quiet {
                carried
            } else {
                (node.at - node.previous) * (0.965 + 0.014 * water)
            };
            let memory = (home - node.at) * (10.0 * self.film.inverse[i]);
            node.previous = node.at;
            node.at = node.at + velocity + (V::new(0.0, 275.0) + memory) * (STEP * STEP);
        }
        self.rail = rail;
    }
    fn take_load(&mut self, rail: f32, finger: Finger) {
        if self.pin == Pin::Runner {
            self.stitch.sew(&mut self.nodes, V::new(rail, 256.0), 1.0);
        } else {
            let strength = finger.engagement(self.pin);
            if strength > 0.0 {
                for n in self.nodes.iter_mut().filter(|n| n.mobile()) {
                    n.at = n.at + finger.gather(n.rest, n.at, strength);
                }
                self.stitch.sew(&mut self.nodes, finger.at, strength);
            }
        }
    }
    pub(super) fn step(&mut self, rail: f32, rain: Rain, finger: Finger, quiet: bool) {
        self.film.run(self.pin, rail, rain);
        self.integrate(rail, quiet);
        self.take_load(rail, finger);
        for s in &self.yarn {
            s.loaded(&mut self.nodes, &self.film.inverse, &self.film.wet);
        }
        for s in self.yarn.iter().rev() {
            s.loaded(&mut self.nodes, &self.film.inverse, &self.film.wet);
        }
        super::face::open_faces(&mut self.nodes, &self.film.inverse);
        self.take_load(rail, finger);
        if quiet {
            for node in &mut self.nodes {
                node.previous = node.at;
            }
        }
    }
}
