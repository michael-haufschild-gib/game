//! The Andri evidence travels independently of the six benches that examine it.
mod benches;
mod exhibits;
mod file;
mod hearing;
mod station;
use file::Docket;
pub(crate) use station::attach;
use std::cell::Cell;

thread_local! {
    static CASE: Cell<Docket> = const { Cell::new(Docket::empty()) };
    static LAST: Cell<u32> = const { Cell::new(0) };
}

#[unsafe(no_mangle)]
pub extern "C" fn family_record() -> u32 {
    CASE.get().encode()
}

#[unsafe(no_mangle)]
pub extern "C" fn family_restore(record: u32, frontier: u32) -> u32 {
    let Some(file) = Docket::decode(record, frontier) else {
        return 0;
    };
    CASE.set(file);
    LAST.set(0);
    1
}

#[unsafe(no_mangle)]
pub extern "C" fn family_result() -> u32 {
    LAST.get()
}
