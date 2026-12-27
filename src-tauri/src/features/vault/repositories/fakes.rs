use std::{
    cell::Cell,
    io,
    path::{Path, PathBuf},
};

use time::OffsetDateTime;
use uuid::Uuid;

use crate::features::vault::{
    domains::{ListedVault, Vault, VaultList},
    repositories::{VaultListRepository, VaultRepository},
};

#[derive(Default)]
pub(crate) struct FakeVaultRepository {
    pub(crate) error: Cell<Option<io::Error>>,
    pub(crate) is_vault: bool,
    pub(crate) set_up_error: Option<io::ErrorKind>,
    pub(crate) was_set_up: Cell<bool>,
}

#[derive(Default)]
pub(crate) struct FakeVaultListRepository {
    /// The folders on the list. The ID of each vault is its position, as in `Uuid::from_u128(0)`.
    pub(crate) folders: Vec<PathBuf>,

    pub(crate) read_error: Option<io::ErrorKind>,
    pub(crate) change_error: Option<io::ErrorKind>,

    /// The last change that the service asked for. `folders` stays as it was.
    pub(crate) change: Cell<Option<ListChange>>,
}

#[derive(Debug, PartialEq)]
pub(crate) enum ListChange {
    /// The ID and the path of the vault.
    Added(Uuid, String),
    Deleted(Uuid),
}

impl FakeVaultListRepository {
    fn record(&self, change: ListChange) -> io::Result<()> {
        if let Some(kind) = self.change_error {
            return Err(kind.into());
        }
        self.change.set(Some(change));
        Ok(())
    }
}

impl VaultRepository for FakeVaultRepository {
    fn read(&self, _folder: &Path) -> io::Result<Option<Vault>> {
        if let Some(error) = self.error.take() {
            return Err(error);
        }
        Ok(self.is_vault.then(|| Vault {
            id: Uuid::new_v4(),
            created_date: OffsetDateTime::UNIX_EPOCH,
        }))
    }

    fn set_up(&self, _folder: &Path, _vault: &Vault) -> io::Result<()> {
        if let Some(kind) = self.set_up_error {
            return Err(kind.into());
        }
        self.was_set_up.set(true);
        Ok(())
    }
}

impl VaultListRepository for FakeVaultListRepository {
    fn read(&self) -> io::Result<VaultList> {
        if let Some(kind) = self.read_error {
            return Err(kind.into());
        }
        let vaults = (0..).zip(&self.folders).map(|(id, folder)| ListedVault {
            id: Uuid::from_u128(id),
            path: folder.to_str().unwrap().into(),
            last_opened: OffsetDateTime::UNIX_EPOCH,
        });
        Ok(VaultList {
            vaults: vaults.collect(),
        })
    }

    fn add(&self, vault: ListedVault) -> io::Result<()> {
        self.record(ListChange::Added(vault.id, vault.path))
    }

    fn delete(&self, id: Uuid) -> io::Result<()> {
        self.record(ListChange::Deleted(id))
    }
}
