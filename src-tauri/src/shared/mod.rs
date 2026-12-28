pub(crate) mod answer;
pub(crate) mod commands;

// macOS sets the color in tauri.conf.json, and Linux can't change it.
#[cfg(windows)]
pub(crate) mod windows_title_bar;
