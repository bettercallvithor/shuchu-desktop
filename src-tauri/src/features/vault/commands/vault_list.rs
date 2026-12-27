use tauri::{AppHandle, Manager};

use crate::features::vault::{
    dtos::ListedVaultDto, repositories::FileVaultListRepository, services,
};

/// Gives the vaults on the list, from the most to the least recently opened, or an empty list if it
/// can't be read.
#[tauri::command]
pub(crate) fn list_vaults(app: AppHandle) -> Vec<ListedVaultDto> {
    let home_folder = app.path().home_dir().ok();
    services::list_vaults(home_folder.as_deref(), &FileVaultListRepository::new(&app))
}
