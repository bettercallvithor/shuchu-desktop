mod features;
mod shared;

use features::vault;
use tauri::Manager;
use tauri_plugin_log::{Target, TargetKind};

/// The label Tauri gives the window, because `tauri.conf.json` sets none.
const MAIN_WINDOW_NAME: &str = "main";

/// Starts Shuchu and keeps it running until the user closes it.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // First, so that a second copy closes before it starts anything else.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window(MAIN_WINDOW_NAME) {
                window
                    .unminimize()
                    .and_then(|()| window.set_focus())
                    .unwrap_or_else(|error| {
                        log::warn!("Couldn't bring the window to the front: {error}")
                    });
            }
        }))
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
            shared::commands::show_error_dialog,
            shared::commands::show_yes_no_dialog,
            vault::list_vaults,
            vault::open_vault,
            vault::pick_folder,
            vault::remove_from_list,
            vault::set_up_vault
        ])
        .setup(|app| {
            // The window starts hidden, so the title bar never shows in another color first.
            let window = app
                .get_webview_window(MAIN_WINDOW_NAME)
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
