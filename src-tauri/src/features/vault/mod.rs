mod commands;
mod contexts;
mod domains;
mod dtos;
mod repositories;
mod services;

#[cfg(test)]
mod integration_tests;

// The glob also brings the hidden macros that Tauri needs to register the command.
pub(crate) use commands::*;
pub(crate) use contexts::CurrentVaultContext;
