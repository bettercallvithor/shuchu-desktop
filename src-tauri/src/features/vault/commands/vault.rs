use tauri::{AppHandle, Manager, WebviewWindow};
use tauri_plugin_dialog::DialogExt;

use crate::{
    features::vault::{
        contexts::CurrentVaultContext,
        domains::CantOpenVault,
        dtos::{CantOpenVaultId, CantPickFolder, CantSetUpVault, OpenedVaultDto},
        repositories::{FileVaultListRepository, FileVaultRepository},
        services,
    },
    shared::answer::{Answer, NoReasonId, Reason},
};

impl From<CantPickFolder> for Reason<CantPickFolder> {
    fn from(error: CantPickFolder) -> Self {
        match error {
            CantPickFolder::PathIsNotText => Self {
                id: CantPickFolder::PathIsNotText,
                text: "Its path has characters that Shuchu can't save. \
                     Rename the folder and try again."
                    .into(),
            },
        }
    }
}

impl From<CantOpenVault> for Reason<CantOpenVaultId> {
    fn from(error: CantOpenVault) -> Self {
        match error {
            CantOpenVault::NoPermission => Self {
                id: CantOpenVaultId::NoPermission,
                text: "You don't have permission to read it.".into(),
            },
            CantOpenVault::NotFound => Self {
                id: CantOpenVaultId::NotFound,
                text: "It can't be found. If it's on an external or network drive, \
                     check that the drive is connected."
                    .into(),
            },
            CantOpenVault::NotAVault => Self {
                id: CantOpenVaultId::NotAVault,
                text: "This folder isn't a vault yet.".into(),
            },
            CantOpenVault::Damaged => Self {
                id: CantOpenVaultId::Damaged,
                text: "The vault is damaged.".into(),
            },
            CantOpenVault::Other(system_text) => Self {
                id: CantOpenVaultId::Other,
                text: system_text,
            },
        }
    }
}

impl From<CantSetUpVault> for Reason<CantSetUpVault> {
    fn from(error: CantSetUpVault) -> Self {
        match error {
            CantSetUpVault::CantSetUp => Self {
                id: CantSetUpVault::CantSetUp,
                text: "This folder can't be used as a vault.".into(),
            },
        }
    }
}

/// Lets the user choose a folder, and gives its full path, or nothing if they cancel.
///
/// # Arguments
///
/// - `window`: the window that the system's folder picker is attached to.
#[tauri::command]
pub(crate) async fn pick_folder(window: WebviewWindow) -> Answer<Option<String>, CantPickFolder> {
    let folder = window
        .dialog()
        .file()
        .set_parent(&window)
        .blocking_pick_folder()
        .and_then(|folder| folder.into_path().ok());

    services::folder_path_as_text(folder).into()
}

/// Opens a vault from its folder, and gives its full path and the path to show. When the folder
/// isn't a vault yet, it gives that as the reason, and nothing changes.
///
/// # Arguments
///
/// - `path`: the full path of the folder to open.
/// - `app`: the running app, which says where the list is saved and which folder is the user's
///   home, and keeps the opened vault.
#[tauri::command]
pub(crate) async fn open_vault(
    path: String,
    app: AppHandle,
) -> Answer<OpenedVaultDto, CantOpenVaultId> {
    let home_folder = app.path().home_dir().ok();
    services::open_vault(
        &path,
        home_folder.as_deref(),
        &FileVaultRepository,
        &FileVaultListRepository::new(&app),
        app.state::<CurrentVaultContext>().inner(),
    )
    .into()
}

/// Closes the opened vault. It never fails.
///
/// # Arguments
///
/// - `app`: the running app, which keeps the opened vault.
#[tauri::command]
pub(crate) async fn close_vault(app: AppHandle) -> Answer<(), NoReasonId> {
    services::close_vault(app.state::<CurrentVaultContext>().inner()).into()
}

/// Sets a folder up as a vault. It doesn't open the vault: `open_vault` does.
///
/// # Arguments
///
/// - `path`: the full path of the folder, which isn't a vault yet.
#[tauri::command]
pub(crate) async fn set_up_vault(path: String) -> Answer<(), CantSetUpVault> {
    services::set_up_vault(&path, &FileVaultRepository).into()
}
