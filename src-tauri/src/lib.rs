mod features;
mod shared;

use features::vault;
use tauri_plugin_log::{Target, TargetKind};

/// Starts Shuchu and keeps it running until the user closes it.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(log::LevelFilter::Info)
                .targets([
                    Target::new(TargetKind::LogDir { file_name: None }),
                    Target::new(TargetKind::Stdout),
                ])
                .build(),
        )
        .plugin(tauri_plugin_dialog::init())
        .manage(vault::CurrentVaultContext::default())
        .invoke_handler(tauri::generate_handler![
            vault::list_vaults,
            vault::try_open_vault
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
