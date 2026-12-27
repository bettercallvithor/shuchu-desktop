use tauri::WebviewWindow;
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};

/// What the user reads when an action fails.
pub(crate) trait ErrorMessage {
    /// The title of the message box.
    fn title(&self) -> &str;
    /// The reason, and what the user can do about it when there is something.
    fn text(&self) -> String;
}

pub(crate) trait OrShowError<T> {
    /// Gives the value, or shows the error to the user and gives nothing.
    ///
    /// # Arguments
    ///
    /// - `window`: the window that the error message is attached to.
    fn or_show_error(self, window: &WebviewWindow) -> Option<T>;
}

impl<T, E: ErrorMessage> OrShowError<T> for Result<T, E> {
    fn or_show_error(self, window: &WebviewWindow) -> Option<T> {
        match self {
            Ok(value) => Some(value),
            Err(error) => {
                show_error(&error, MessageDialogButtons::Ok, window);
                None
            }
        }
    }
}

/// Shows the error with two buttons, and answers whether the user said yes.
///
/// # Arguments
///
/// - `error`: what went wrong. Its title and text are what the user reads.
/// - `first_button`: the text of the button that answers yes.
/// - `second_button`: the text of the button that answers no. Closing the message counts as
///   choosing it.
/// - `window`: the window that the message is attached to.
pub(crate) fn show_error_with_buttons(
    error: &impl ErrorMessage,
    first_button: &str,
    second_button: &str,
    window: &WebviewWindow,
) -> bool {
    let buttons = MessageDialogButtons::OkCancelCustom(first_button.into(), second_button.into());
    show_error(error, buttons, window)
}

fn show_error(
    error: &impl ErrorMessage,
    buttons: MessageDialogButtons,
    window: &WebviewWindow,
) -> bool {
    window
        .dialog()
        .message(error.text())
        .title(error.title())
        .kind(MessageDialogKind::Error)
        .buttons(buttons)
        .parent(window)
        .blocking_show()
}
