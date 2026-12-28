use tauri::{AppHandle, Manager};
use uuid::Uuid;

use crate::{
    features::vault::{
        dtos::{CantListVaults, CantRemoveFromList, ListedVaultDto},
        repositories::FileVaultListRepository,
        services,
    },
    shared::answer::{Answer, Reason},
};

impl From<CantListVaults> for Reason<CantListVaults> {
    fn from(error: CantListVaults) -> Self {
        match error {
            CantListVaults::CantReadList => Self {
                id: CantListVaults::CantReadList,
                text: "Your vaults and their files aren't affected. \
                     Open a vault from its folder to put it on the list again."
                    .into(),
            },
        }
    }
}

impl From<CantRemoveFromList> for Reason<CantRemoveFromList> {
    fn from(error: CantRemoveFromList) -> Self {
        match error {
            CantRemoveFromList::CantRemove => Self {
                id: CantRemoveFromList::CantRemove,
                text: "Nothing in its folder changed. Try again.".into(),
            },
        }
    }
}

/// Gives the vaults on the list, from the most to the least recently opened.
///
/// # Arguments
///
/// - `app`: the running app, which says where the list is saved and which folder is the user's
///   home.
#[tauri::command]
pub(crate) async fn list_vaults(app: AppHandle) -> Answer<Vec<ListedVaultDto>, CantListVaults> {
    let home_folder = app.path().home_dir().ok();
    services::list_vaults(home_folder.as_deref(), &FileVaultListRepository::new(&app)).into()
}

/// Removes a vault from the list. Nothing in its folder changes.
///
/// # Arguments
///
/// - `id`: the ID of the vault to remove, as `list_vaults` gives it.
/// - `app`: the running app, which says where the list is saved.
#[tauri::command]
pub(crate) async fn remove_from_list(id: Uuid, app: AppHandle) -> Answer<(), CantRemoveFromList> {
    services::remove_from_list(id, &FileVaultListRepository::new(&app)).into()
}
