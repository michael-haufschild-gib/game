//! The station machinery every circle shares: props, the station trait and
//! campaign table, retained rooms, checkpoints, side-stage composition, the
//! common rigs and the house-entrance bell that precedes the first room.
pub mod callbell;
pub(crate) mod checkpoint;
pub(crate) mod machine;
pub(crate) mod props;
pub(crate) mod rig;
pub(crate) mod side_stage;
pub(crate) mod station;
pub(crate) mod world;
