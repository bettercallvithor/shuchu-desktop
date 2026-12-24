use std::path::PathBuf;

use tauri::{Manager, WebviewWindow};
use tauri_plugin_dialog::DialogExt;

use super::{domain::CantOpenVault, repositories::OpenedVault, services::open_chosen_folder};
use crate::shared::errors::{ErrorMessage, OrShowError};

/// Lets the user choose a folder, and answers whether it was opened as a vault.
#[tauri::command]
pub(crate) async fn try_open_vault(window: WebviewWindow) -> bool {
    let folder = pick_folder(&window);

    open_chosen_folder(folder, window.state::<OpenedVault>().inner())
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
            // Rust adds the error code after the system's text.
            Self::Other(error) => match error.rsplit_once(" (os error ") {
                Some((system_text, _)) => system_text.into(),
                None => error.clone(),
            },
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn each_reason_has_its_text() {
        assert_eq!(
            CantOpenVault::NoPermission.title(),
            "This folder can't be opened"
        );
        assert_eq!(
            CantOpenVault::NoPermission.text(),
            "You don't have permission to read it."
        );
        assert_eq!(
            CantOpenVault::NotFound.text(),
            "It can't be found. If it's on an external or network drive, check that the drive is connected."
        );
        assert_eq!(
            CantOpenVault::Other("Not a directory (os error 20)".into()).text(),
            "Not a directory"
        );
    }
}
