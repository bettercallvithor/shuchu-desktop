use std::{path::PathBuf, sync::Mutex};

/// The path of the opened vault.
#[derive(Default)]
pub(crate) struct CurrentVaultContext(Mutex<Option<PathBuf>>);

impl CurrentVaultContext {
    /// Keeps the folder as the opened vault, in place of any earlier one.
    ///
    /// # Arguments
    ///
    /// - `folder`: the folder of the vault that was just opened.
    pub(in crate::features::vault) fn set(&self, folder: PathBuf) {
        *self.0.lock().unwrap() = Some(folder);
    }

    /// The path of the opened vault, or nothing if no vault is opened.
    #[cfg(test)]
    pub(in crate::features::vault) fn path(&self) -> Option<PathBuf> {
        self.0.lock().unwrap().clone()
    }
}
