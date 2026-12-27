use std::{
    fmt::Display,
    fs::{self, File},
    io::{self, Write},
    path::Path,
};

use crate::features::vault::domains::Vault;

const VAULT_FILE: &str = "vault.json";

/// The folders that are vaults, or can be.
pub(crate) trait VaultRepository {
    /// Gives the vault saved in the folder's `vault.json`, or nothing if the folder isn't a vault
    /// yet. If the folder or the file can't be read, gives the system's error. If the file's content
    /// isn't valid, gives an error of kind `InvalidData`.
    ///
    /// # Arguments
    ///
    /// - `folder`: the folder that the user wants to open. It doesn't have to be a vault.
    fn read(&self, folder: &Path) -> io::Result<Option<Vault>>;

    /// Saves the vault in a new `vault.json` in the folder, and fails if there is one already.
    ///
    /// # Arguments
    ///
    /// - `folder`: the folder that becomes a vault. It has to exist already.
    /// - `vault`: the new vault's ID and creation date, which stay with the folder.
    fn set_up(&self, folder: &Path, vault: &Vault) -> io::Result<()>;
}

/// The real folders on the user's computer.
pub(crate) struct FileVaultRepository;

impl VaultRepository for FileVaultRepository {
    fn read(&self, folder: &Path) -> io::Result<Option<Vault>> {
        // Without this, a missing folder would look like one that isn't a vault yet.
        for entry in fs::read_dir(folder)? {
            entry?;
        }

        match fs::read_to_string(folder.join(VAULT_FILE)) {
            Ok(text) => serde_json::from_str(&text).map(Some).map_err(damaged),
            Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(None),
            // The file has bytes that aren't text.
            Err(error) if error.kind() == io::ErrorKind::InvalidData => Err(damaged(error)),
            Err(error) => Err(error),
        }
    }

    fn set_up(&self, folder: &Path, vault: &Vault) -> io::Result<()> {
        let text = serde_json::to_string(vault)?;
        let path = folder.join(VAULT_FILE);

        let mut file = File::create_new(&path)?;
        file.write_all(text.as_bytes()).inspect_err(|_| {
            let _ = fs::remove_file(&path);
        })
    }
}

/// The error for a `vault.json` with content that isn't valid.
fn damaged(error: impl Display) -> io::Error {
    io::Error::new(
        io::ErrorKind::InvalidData,
        format!("{VAULT_FILE} is damaged: {error}"),
    )
}

#[cfg(test)]
mod tests {
    use tempfile::TempDir;
    use time::OffsetDateTime;
    use uuid::Uuid;

    use super::*;

    fn vault(id: u128) -> Vault {
        Vault {
            id: Uuid::from_u128(id),
            created_date: OffsetDateTime::UNIX_EPOCH,
        }
    }

    #[test]
    fn read_when_the_vault_is_damaged_gives_invalid_data() {
        let without_id = r#"{"createdDate":"1970-01-01T00:00:00Z"}"#;
        let not_text = b"\xff";

        for content in [b"damaged", without_id.as_bytes(), not_text] {
            let folder = TempDir::new().unwrap();
            fs::write(folder.path().join(VAULT_FILE), content).unwrap();

            let error = FileVaultRepository.read(folder.path()).err().unwrap();
            assert_eq!(error.kind(), io::ErrorKind::InvalidData);
        }
    }

    #[test]
    fn read_when_the_folder_is_missing_gives_not_found() {
        let temp_dir = TempDir::new().unwrap();
        let missing_folder = temp_dir.path().join("missing");

        let error = FileVaultRepository.read(&missing_folder).err().unwrap();
        assert_eq!(error.kind(), io::ErrorKind::NotFound);
    }

    #[test]
    fn set_up_saves_the_vault() {
        let folder = TempDir::new().unwrap();
        let new_vault = vault(1);
        assert!(FileVaultRepository.read(folder.path()).unwrap().is_none());

        FileVaultRepository
            .set_up(folder.path(), &new_vault)
            .unwrap();
        let saved_vault = FileVaultRepository.read(folder.path()).unwrap().unwrap();
        assert_eq!(saved_vault.id, new_vault.id);
        assert_eq!(saved_vault.created_date, new_vault.created_date);
    }

    #[test]
    fn set_up_when_the_folder_is_already_a_vault_fails_and_keeps_it() {
        let folder = TempDir::new().unwrap();
        let first_vault = vault(1);
        FileVaultRepository
            .set_up(folder.path(), &first_vault)
            .unwrap();

        let result = FileVaultRepository.set_up(folder.path(), &vault(2));
        assert!(result.is_err());
        let saved_vault = FileVaultRepository.read(folder.path()).unwrap().unwrap();
        assert_eq!(saved_vault.id, first_vault.id);
    }
}
