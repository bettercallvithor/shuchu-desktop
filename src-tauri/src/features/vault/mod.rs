mod commands;
mod domain;
#[cfg(test)]
mod integration_tests;
mod repositories;
mod services;

// The glob also brings the hidden macros that Tauri needs to register the command.
pub(crate) use commands::*;
pub(crate) use repositories::OpenedVault;
