mod vault;
mod vault_list;

pub(super) use vault::{FileVaultRepository, VaultRepository};
pub(super) use vault_list::{FileVaultListRepository, VaultListRepository};

#[cfg(test)]
mod fakes;
#[cfg(test)]
pub(super) use fakes::{FakeVaultListRepository, FakeVaultRepository, ListChange};
