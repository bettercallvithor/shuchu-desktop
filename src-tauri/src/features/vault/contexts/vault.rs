use std::{path::PathBuf, sync::Mutex};

/// The vault that is in use while the app runs.
#[derive(Default)]
pub(crate) struct CurrentVaultContext {
    /// The path of the opened vault. It has no value when no vault is open.
    path: Mutex<Option<PathBuf>>,
}

impl CurrentVaultContext {
    /// Keeps the folder as the opened vault, in place of any earlier one.
    ///
    /// # Arguments
    ///
    /// - `folder`: the folder of the vault that was just opened.
    pub(in crate::features::vault) fn set(&self, folder: PathBuf) {
        *self.path.lock().unwrap() = Some(folder);
    }

    /// Forgets the opened vault, so that no vault is open.
    pub(in crate::features::vault) fn clear(&self) {
        *self.path.lock().unwrap() = None;
    }

    /// The path of the opened vault, or nothing if no vault is opened.
    #[cfg(test)]
    pub(in crate::features::vault) fn path(&self) -> Option<PathBuf> {
        self.path.lock().unwrap().clone()
    }
}
