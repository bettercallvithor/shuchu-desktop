mod features;
mod shared;

use features::vault;
use tauri::Manager;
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
        .setup(|app| {
            // The window starts hidden, so the title bar never shows in another color first.
            let window = app
                .get_webview_window("main")
                .expect("the main window should exist");
            #[cfg(windows)]
            shared::windows_title_bar::color_title_bar(&window)
                .unwrap_or_else(|error| log::warn!("Couldn't color the title bar: {error}"));
            window.show()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
