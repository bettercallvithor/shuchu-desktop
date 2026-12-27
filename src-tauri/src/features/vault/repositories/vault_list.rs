use std::{
    fs::{self, File},
    io::{self, Write},
    path::{Path, PathBuf},
};

use tauri::{AppHandle, Manager};
use uuid::Uuid;

use crate::features::vault::domains::{ListedVault, VaultList};

const VAULT_LIST_FILE: &str = "vaults.json";

/// The list of vaults, saved between sessions.
pub(crate) trait VaultListRepository {
    /// Gives the saved list, or an empty one if none was saved yet. If the list can't be read or
    /// isn't valid, gives the error.
    fn read(&self) -> io::Result<VaultList>;

    /// Puts the vault first on the list. Replaces the same vault, even if it was in another folder,
    /// and any other vault with the same path. If the list can't be read, logs the error and starts
    /// a new list with this vault.
    ///
    /// # Arguments
    ///
    /// - `vault`: the vault that was just opened, with where it is now and when it was opened.
    fn add(&self, vault: ListedVault) -> io::Result<()>;

    /// Deletes one vault from the list, and keeps the others. If the list can't be read, gives the
    /// error and saves nothing.
    ///
    /// # Arguments
    ///
    /// - `id`: the ID of the vault to delete, which stays the same when its folder is renamed or
    ///   moved.
    fn delete(&self, id: Uuid) -> io::Result<()>;
}

/// The real `vaults.json` on the user's computer.
pub(crate) struct FileVaultListRepository {
    /// The folder of the file, or why there is none. Without a folder, nothing can be read or saved.
    pub(crate) folder: Result<PathBuf, String>,
}

impl FileVaultListRepository {
    /// Uses the `vaults.json` in the app's local data folder. If the system doesn't give that
    /// folder, every call that needs it gives the error.
    ///
    /// # Arguments
    ///
    /// - `app`: the running app, which knows where that folder is on this computer.
    pub(crate) fn new(app: &AppHandle) -> Self {
        Self {
            folder: app
                .path()
                .app_local_data_dir()
                .map_err(|error| error.to_string()),
        }
    }

    fn folder(&self) -> io::Result<PathBuf> {
        self.folder.clone().map_err(io::Error::other)
    }

    /// Saves the list in place of the earlier one, which stays as it was if this fails.
    fn save(&self, vault_list: &VaultList) -> io::Result<()> {
        let folder = self.folder()?;
        let text = serde_json::to_string(vault_list)?;

        // Written here first and then renamed, so a crash never leaves half a `vaults.json`.
        let temporary_path = folder.join(format!("{VAULT_LIST_FILE}.tmp"));

        fs::create_dir_all(&folder)?;
        write_to_disk(&temporary_path, &text)
            .and_then(|()| fs::rename(&temporary_path, folder.join(VAULT_LIST_FILE)))
            .inspect_err(|_| {
                let _ = fs::remove_file(&temporary_path);
            })
    }
}

impl VaultListRepository for FileVaultListRepository {
    fn read(&self) -> io::Result<VaultList> {
        match fs::read(self.folder()?.join(VAULT_LIST_FILE)) {
            Ok(text) => Ok(serde_json::from_slice(&text)?),
            Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(VaultList::default()),
            Err(error) => Err(error),
        }
    }

    fn add(&self, vault: ListedVault) -> io::Result<()> {
        let mut vault_list = self.read().unwrap_or_else(|error| {
            log::error!("Can't read the list of vaults: {error}");
            VaultList::default()
        });
        vault_list
            .vaults
            .retain(|listed_vault| listed_vault.id != vault.id && listed_vault.path != vault.path);
        vault_list.vaults.insert(0, vault);
        self.save(&vault_list)
    }

    fn delete(&self, id: Uuid) -> io::Result<()> {
        let mut vault_list = self.read()?;
        vault_list.vaults.retain(|vault| vault.id != id);
        self.save(&vault_list)
    }
}

/// Writes the file, and waits until its content is really on the disk.
fn write_to_disk(path: &Path, text: &str) -> io::Result<()> {
    let mut file = File::create(path)?;
    file.write_all(text.as_bytes())?;
    file.sync_all()
}

#[cfg(test)]
mod tests {
    use tempfile::TempDir;
    use time::OffsetDateTime;

    use super::*;

    fn repository_in(temp_dir: &TempDir) -> FileVaultListRepository {
        FileVaultListRepository {
            folder: Ok(temp_dir.path().into()),
        }
    }

    fn vault(id: u128, path: &str) -> ListedVault {
        ListedVault {
            id: Uuid::from_u128(id),
            path: path.into(),
            last_opened: OffsetDateTime::UNIX_EPOCH,
        }
    }

    /// The ID and the path of each vault on the list, in order.
    fn rows(vault_list: &VaultList) -> Vec<(u128, &str)> {
        let vaults = vault_list.vaults.iter();
        vaults
            .map(|vault| (vault.id.as_u128(), vault.path.as_str()))
            .collect()
    }

    #[test]
    fn read_when_nothing_was_saved_gives_an_empty_list() {
        let temp_dir = TempDir::new().unwrap();
        let vault_list = repository_in(&temp_dir).read().unwrap();
        assert!(vault_list.vaults.is_empty());
    }

    #[test]
    fn add_puts_the_vault_first_and_replaces_the_same_id_or_path() {
        for (added, expected) in [
            // A new vault
            ((3, "art"), vec![(3, "art"), (2, "music"), (1, "math")]),
            // The same ID
            ((1, "art"), vec![(1, "art"), (2, "music")]),
            // The same path
            ((3, "math"), vec![(3, "math"), (2, "music")]),
        ] {
            let temp_dir = TempDir::new().unwrap();
            let repository = repository_in(&temp_dir);
            repository.add(vault(1, "math")).unwrap();
            repository.add(vault(2, "music")).unwrap();

            repository.add(vault(added.0, added.1)).unwrap();
            assert_eq!(rows(&repository.read().unwrap()), expected);
        }
    }

    #[test]
    fn add_when_the_list_is_damaged_starts_a_new_one() {
        let temp_dir = TempDir::new().unwrap();
        let repository = repository_in(&temp_dir);
        fs::write(temp_dir.path().join(VAULT_LIST_FILE), "damaged").unwrap();

        repository.add(vault(1, "math")).unwrap();
        assert_eq!(rows(&repository.read().unwrap()), [(1, "math")]);
    }

    #[test]
    fn delete_keeps_the_others() {
        let temp_dir = TempDir::new().unwrap();
        let repository = repository_in(&temp_dir);
        repository.add(vault(1, "math")).unwrap();
        repository.add(vault(2, "music")).unwrap();
        repository.add(vault(3, "art")).unwrap();

        repository.delete(Uuid::from_u128(2)).unwrap();
        assert_eq!(rows(&repository.read().unwrap()), [(3, "art"), (1, "math")]);
    }

    #[test]
    fn delete_when_the_list_is_damaged_fails_and_keeps_the_file() {
        let temp_dir = TempDir::new().unwrap();
        let vault_list_file = temp_dir.path().join(VAULT_LIST_FILE);
        fs::write(&vault_list_file, "damaged").unwrap();

        let result = repository_in(&temp_dir).delete(Uuid::from_u128(1));
        assert!(result.is_err());
        assert_eq!(fs::read_to_string(&vault_list_file).unwrap(), "damaged");
    }
}
