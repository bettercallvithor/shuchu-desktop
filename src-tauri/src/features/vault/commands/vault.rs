use std::path::PathBuf;

use tauri::{Manager, WebviewWindow};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons};

use crate::{
    features::vault::{
        contexts::CurrentVaultContext,
        domains::CantOpenVault,
        repositories::{FileVaultListRepository, FileVaultRepository},
        services,
    },
    shared::errors::{ErrorMessage, OrShowError, show_error_with_buttons},
};

impl ErrorMessage for CantOpenVault {
    fn title(&self) -> &str {
        "This folder can't be opened"
    }

    fn text(&self) -> String {
        match self {
            Self::NoPermission => "You don't have permission to read it.".into(),
            Self::NotFound => "It can't be found. If it's on an external or network drive, \
                 check that the drive is connected."
                .into(),
            Self::PathIsNotText => "Its path has characters that Shuchu can't save. \
                 Rename the folder and try again."
                .into(),
            Self::Damaged => "The vault is damaged.".into(),
            Self::CantSetUp => "This folder can't be used as a vault.".into(),
            Self::Other(system_text) => system_text.clone(),
        }
    }
}

/// Opens a folder, and answers whether it was opened as a vault. Asks before setting it up if it
/// isn't a vault yet.
///
/// # Arguments
///
/// - `path`: the folder to open, such as a vault on the list. Without it, the system's folder
///   picker opens, so the user can choose one.
/// - `window`: the window that the folder picker, the question and the error messages are attached
///   to.
#[tauri::command]
pub(crate) async fn try_open_vault(path: Option<String>, window: WebviewWindow) -> bool {
    let folder = path.map(PathBuf::from).or_else(|| pick_folder(&window));

    services::open_chosen_folder(
        folder,
        || confirm_set_up(&window),
        |reason| confirm_remove(reason, &window),
        &FileVaultRepository,
        &FileVaultListRepository::new(window.app_handle()),
        window.state::<CurrentVaultContext>().inner(),
    )
    .or_show_error(&window)
    .unwrap_or(false)
}

/// Lets the user choose a folder. Gives nothing if they cancel.
fn pick_folder(window: &WebviewWindow) -> Option<PathBuf> {
    window
        .dialog()
        .file()
        .set_parent(window)
        .blocking_pick_folder()
        .and_then(|folder| folder.into_path().ok())
}

/// Asks whether to use the folder as a vault. Closing the question counts as a no.
fn confirm_set_up(window: &WebviewWindow) -> bool {
    window
        .dialog()
        .message("Use this folder as a vault?")
        .title("Shuchu")
        .buttons(MessageDialogButtons::OkCancelCustom(
            "Yes".into(),
            "No".into(),
        ))
        .parent(window)
        .blocking_show()
}

/// Says why the vault can't be opened, and asks whether to remove it from the list.
fn confirm_remove(reason: &CantOpenVault, window: &WebviewWindow) -> bool {
    show_error_with_buttons(reason, "Remove from list", "Keep", window)
}
