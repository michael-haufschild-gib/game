//! The Ninth Bell's native stage machines, compiled to one Wasm module.
//! `core` holds the station machinery, `physics` the bodies, water, cloth and
//! fire that several circles share, `circles` the nine circles and the square,
//! and `arcs` the stories that cross circles. Every Wasm export is reachable
//! from the crate root.
mod abi;
pub mod arcs;
pub mod circles;
pub mod core;
pub mod physics;

pub use abi::*;
