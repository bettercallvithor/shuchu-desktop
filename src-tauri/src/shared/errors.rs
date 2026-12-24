use tauri::WebviewWindow;
use tauri_plugin_dialog::{DialogExt, MessageDialogKind};

/// What the user reads when an action fails.
pub(crate) trait ErrorMessage {
    /// The title of the message box.
    fn title(&self) -> &str;
    /// The reason, and what the user can do about it when there is something.
    fn text(&self) -> String;
}

pub(crate) trait OrShowError<T> {
    /// Gives the value, or shows the error to the user and gives nothing.
    fn or_show_error(self, window: &WebviewWindow) -> Option<T>;
}

impl<T, E: ErrorMessage> OrShowError<T> for Result<T, E> {
    fn or_show_error(self, window: &WebviewWindow) -> Option<T> {
        match self {
            Ok(value) => Some(value),
            Err(error) => {
                window
                    .dialog()
                    .message(error.text())
                    .title(error.title())
                    .kind(MessageDialogKind::Error)
                    .parent(window)
                    .blocking_show();
                None
            }
        }
    }
}
