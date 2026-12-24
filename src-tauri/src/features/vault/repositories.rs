use std::{
    fs, io,
    path::{Path, PathBuf},
    sync::Mutex,
};

/// The folders that can be vaults, and the one that is opened.
pub(super) trait VaultRepository {
    /// Lists the folder to check that it can be read, and gives the system's error if it can't.
    fn check_readable(&self, folder: &Path) -> io::Result<()>;

    /// Keeps the folder as the opened vault, in place of any earlier one.
    fn set_opened(&self, folder: PathBuf);
}

/// The path of the opened vault. It stays in Rust and is never sent to React.
#[derive(Default)]
pub(crate) struct OpenedVault(Mutex<Option<PathBuf>>);

impl VaultRepository for OpenedVault {
    fn check_readable(&self, folder: &Path) -> io::Result<()> {
        for entry in fs::read_dir(folder)? {
            entry?;
        }
        Ok(())
    }

    fn set_opened(&self, folder: PathBuf) {
        *self.0.lock().unwrap() = Some(folder);
    }
}

#[cfg(test)]
impl OpenedVault {
    /// The path of the opened vault, or nothing if no vault is opened.
    pub(super) fn path(&self) -> Option<PathBuf> {
        self.0.lock().unwrap().clone()
    }
}
