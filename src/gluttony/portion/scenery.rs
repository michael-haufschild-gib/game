use super::*;

impl Portion {
    fn leaf(&self, g: &Grip) -> Prop {
        let a = self.back(g) * std::f32::consts::PI;
        let mut p = Prop::material(
            227,
            Point::new(BIND.x + 82. * a.cos(), BIND.y - 32. * a.sin()),
            self.back(g) > 0.91,
            !self.public,
        );
        p.angle = a;
        p
    }

    fn binding(&self) -> Prop {
        let at = if self.hinged { BIND } else { LEAF };
        Prop::material(228, at, self.hinged, !self.public)
    }

    pub(super) fn scenery(&self, id: u32, g: &Grip) -> Option<Prop> {
        let edit = !self.public;
        let p = match id {
            0 => self.leaf(g),
            1 => g.show(id, self.binding()),
            2 | 3 => Prop::material(
                229,
                Point::new(self.arms(g)[id as usize - 2], 280.),
                false,
                edit,
            ),
            4 => Prop::material(
                230,
                Point::new(719., 253. + 64. * self.press(g)),
                self.press(g) > 0.7,
                edit,
            ),
            5 => Prop::material(
                217,
                Point::new(679., self.lamp(g)),
                self.contrast(g) > 0.71,
                edit,
            ),
            6 => g.show(
                id,
                Prop::material(231, if self.slip { SHOE } else { SLIP }, self.slip, edit),
            ),
            7 => Prop::material(
                232,
                Point::new(583., 374.),
                self.legible(g),
                edit && self.legible(g),
            ),
            8 => Prop::material(218, BIND, self.hinged, false),
            9 => Prop::material(202, SHOE, self.slip, false),
            _ => return None,
        };
        Some(p)
    }
}
