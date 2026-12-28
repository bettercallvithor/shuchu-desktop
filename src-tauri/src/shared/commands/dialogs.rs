use serde::Serialize;
use tauri::WebviewWindow;
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};

use crate::shared::answer::{Answer, Reason};

/// The ID of the reasons of a command that never fails. It has no values, so there can't be one.
#[derive(Serialize)]
pub(crate) enum NoReasonId {}

/// Shows why something failed, and answers whether the user chose the first button.
///
/// # Arguments
///
/// - `title`: the title of the message.
/// - `text`: the reason, and what the user can do about it when there is something.
/// - `buttons`: the texts of the first and the second button. Closing the message counts as
///   choosing the second one. Without them, the message only has OK.
/// - `window`: the window that the message is attached to.
#[tauri::command]
pub(crate) async fn show_error_dialog(
    title: String,
    text: String,
    buttons: Option<(String, String)>,
    window: WebviewWindow,
) -> Answer<bool, NoReasonId> {
    let buttons = match buttons {
        Some((first, second)) => MessageDialogButtons::OkCancelCustom(first, second),
        None => MessageDialogButtons::Ok,
    };
    let chose_first_button = window
        .dialog()
        .message(text)
        .title(title)
        .kind(MessageDialogKind::Error)
        .buttons(buttons)
        .parent(&window)
        .blocking_show();
    Ok::<_, Reason<NoReasonId>>(chose_first_button).into()
}

/// Asks a yes or no question, and answers whether the user chose **Yes**.
///
/// # Arguments
///
/// - `title`: the title of the dialog.
/// - `text`: the question. Closing the dialog counts as **No**.
/// - `window`: the window that the dialog is attached to.
#[tauri::command]
pub(crate) async fn show_yes_no_dialog(
    title: String,
    text: String,
    window: WebviewWindow,
) -> Answer<bool, NoReasonId> {
    let chose_yes = window
        .dialog()
        .message(text)
        .title(title)
        .buttons(MessageDialogButtons::OkCancelCustom(
            "Yes".into(),
            "No".into(),
        ))
        .parent(&window)
        .blocking_show();
    Ok::<_, Reason<NoReasonId>>(chose_yes).into()
}
