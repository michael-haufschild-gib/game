use super::{
    contacts::Contacts,
    mesh::{Node, Seam},
    pattern::{Material, Pattern},
    vector::V,
};
const STEP: f32 = 1.0 / 120.0;

pub(super) struct Patch {
    cut: Pattern,
    pub(super) pending: Contacts,
    nodes: Vec<Node>,
    seams: Vec<Seam>,
    packed: [f32; 48],
    remainder: f32,
    age: f32,
}

impl Patch {
    pub(super) fn new(cut: Pattern) -> Self {
        let nodes = Node::build(cut);
        let seams = Seam::weave(cut, &nodes);
        let mut patch = Self {
            cut,
            nodes,
            seams,
            packed: [0.0; 48],
            pending: Contacts::default(),
            remainder: 0.0,
            age: 0.0,
        };
        patch.pack();
        patch
    }
    pub(super) fn points(&self) -> &[f32] {
        &self.packed[..self.nodes.len() * 2]
    }
    fn pack(&mut self) {
        for (pair, node) in self.packed.chunks_exact_mut(2).zip(&self.nodes) {
            pair.copy_from_slice(&[node.at.x, node.at.y]);
        }
    }
    fn integrate(&mut self, area_wind:f32) {
        let phase = self.cut.phase + self.age;
        let air = area_wind * self.cut.wind * (1.0 + 0.31 * (phase * 1.71).sin() + 0.17 * (phase * 3.07).sin());
        let (drag, memory, air_scale) = match self.cut.material {
            Material::Hemp => (0.987, 1.5, 0.42),
            Material::Gauze => (0.972, 1.2, 1.5),
            Material::Proof => (0.976, 4.4, 0.93),
            _ => (0.982, 2.4, 1.0),
        };
        let force = V::new(air * air_scale, 225.0);
        for node in self.nodes.iter_mut().filter(|node| node.mobile()) {
            let velocity = (node.at - node.previous) * drag;
            node.previous = node.at;
            node.at = node.at + velocity + (force + (node.rest - node.at) * memory) * (STEP * STEP);
        }
    }
    fn collisions(&mut self, contacts: &Contacts, fraction: f32) {
        for node in self.nodes.iter_mut().filter(|node| node.mobile()) {
            for obstacle in &contacts.obstacles {
                let correction = obstacle.push(node.at, fraction);
                node.at = node.at + correction;
                node.previous = node.previous + correction * 0.78;
            }
        }
    }
    fn relax(&mut self, contacts: &Contacts, fraction: f32) {
        for seam in &self.seams {
            seam.project(&mut self.nodes);
        }
        self.collisions(contacts, fraction);
        for seam in self.seams.iter().rev() {
            seam.project(&mut self.nodes);
        }
        self.collisions(contacts, fraction);
    }
    fn quiet(&mut self, contacts: &Contacts) {
        for node in &mut self.nodes {
            node.at = node.rest;
        }
        self.relax(contacts, 1.0);
        for node in &mut self.nodes {
            node.previous = node.at;
        }
        self.remainder = 0.0;
    }
    pub(super) fn step(&mut self, scene: u32, seconds: f32, flags: u32) {
        let mut contacts = std::mem::take(&mut self.pending);
        if !seconds.is_finite() || seconds <= 0.0 {
            return;
        }
        let dt = seconds.min(6.0 * STEP);
        contacts.actors(scene, flags, dt);
        if flags & 4 != 0 {
            self.quiet(&contacts);
        } else {
            self.advance(&contacts, dt,crate::circles::lust::side::windwalk::air_factor(scene));
        }
        self.pack();
    }
    fn advance(&mut self, contacts: &Contacts, dt: f32, area_wind:f32) {
        self.remainder += dt;
        let count = ((self.remainder + f32::EPSILON) / STEP).floor().min(6.0) as u32;
        self.remainder = (self.remainder - count as f32 * STEP).max(0.0);
        for step in 0..count {
            self.age = (self.age + STEP) % 3600.0;
            self.integrate(area_wind);
            self.relax(contacts, (step + 1) as f32 / count as f32);
        }
    }
}
