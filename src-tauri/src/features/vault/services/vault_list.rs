use std::path::Path;

use time::OffsetDateTime;
use uuid::Uuid;

use super::vault_path::shown_path;
use crate::features::vault::{
    domains::ListedVault,
    dtos::{CantListVaults, CantRemoveFromList, ListedVaultDto},
    repositories::VaultListRepository,
};

/// Gives the vaults on the list, in order.
///
/// # Arguments
///
/// - `home_folder`: the user's home folder, shown as `~` in the paths. Without it, the paths are
///   shown whole.
/// - `vault_list_repository`: where the list is read from.
pub(crate) fn list_vaults(
    home_folder: Option<&Path>,
    vault_list_repository: &impl VaultListRepository,
) -> Result<Vec<ListedVaultDto>, CantListVaults> {
    let vault_list = vault_list_repository.read().map_err(|error| {
        log::error!("Can't read the list of vaults: {error}");
        CantListVaults::CantReadList
    })?;

    let vaults = vault_list
        .vaults
        .into_iter()
        .map(|listed_vault| {
            let vault_folder = Path::new(&listed_vault.path);
            // A drive or the root has no name.
            let vault_name = vault_folder.file_name().unwrap_or(vault_folder.as_os_str());

            ListedVaultDto {
                id: listed_vault.id,
                name: vault_name.display().to_string(),
                shown_path: shown_path(vault_folder, home_folder),
                path: listed_vault.path,
                last_opened: listed_vault.last_opened,
            }
        })
        .collect();
    Ok(vaults)
}

/// Removes the vault from the list.
///
/// # Arguments
///
/// - `id`: the ID of the vault to remove. The others stay on the list.
/// - `vault_list_repository`: the saved list that the vault leaves. The vault's folder isn't
///   touched.
pub(crate) fn remove_from_list(
    id: Uuid,
    vault_list_repository: &impl VaultListRepository,
) -> Result<(), CantRemoveFromList> {
    vault_list_repository.delete(id).map_err(|error| {
        log::error!("Can't remove the vault {id} from the list: {error}");
        CantRemoveFromList::CantRemove
    })
}

/// Adds the vault that was just opened to the list. Only logs what goes wrong.
///
/// # Arguments
///
/// - `id`: the ID saved in the vault, which finds it on the list even after its folder moves.
/// - `path`: where the vault's folder is now, which is what opens it again from the list.
/// - `vault_list_repository`: the list that gets the vault.
pub(super) fn add_to_list(id: Uuid, path: &str, vault_list_repository: &impl VaultListRepository) {
    let opened_vault = ListedVault {
        id,
        path: path.into(),
        last_opened: OffsetDateTime::now_utc().truncate_to_second(),
    };

    vault_list_repository
        .add(opened_vault)
        .unwrap_or_else(|error| log::error!("Can't add the vault {path} to the list: {error}"));
}

#[cfg(test)]
mod tests {
    use std::{io, path::MAIN_SEPARATOR_STR};

    use super::*;
    use crate::features::vault::repositories::{FakeVaultListRepository, ListChange};

    #[test]
    fn list_vaults_gives_names_and_shown_paths() {
        let home = Path::new("ana");
        let vault_list_repository = FakeVaultListRepository {
            folders: vec![home.join("Studies"), MAIN_SEPARATOR_STR.into()],
            ..Default::default()
        };

        let vaults = list_vaults(Some(home), &vault_list_repository).unwrap();

        assert_eq!(vaults[0].name, "Studies");
        assert_eq!(
            vaults[0].shown_path,
            format!("~{MAIN_SEPARATOR_STR}Studies")
        );
        // The root has no name, so its path is shown instead.
        assert_eq!(vaults[1].name, MAIN_SEPARATOR_STR);
    }

    #[test]
    fn list_vaults_when_reading_fails_gives_the_reason() {
        let vault_list_repository = FakeVaultListRepository {
            read_error: Some(io::ErrorKind::PermissionDenied),
            ..Default::default()
        };

        assert_eq!(
            list_vaults(None, &vault_list_repository).err(),
            Some(CantListVaults::CantReadList)
        );
    }

    #[test]
    fn add_to_list_adds_the_vault() {
        let vault_list_repository = FakeVaultListRepository::default();
        let id = Uuid::new_v4();

        add_to_list(id, "music", &vault_list_repository);
        assert_eq!(
            vault_list_repository.change.take(),
            Some(ListChange::Added(id, "music".into()))
        );
    }

    #[test]
    fn remove_from_list_deletes_the_vault_or_gives_the_reason() {
        let mut vault_list_repository = FakeVaultListRepository::default();
        let id = Uuid::new_v4();

        assert_eq!(remove_from_list(id, &vault_list_repository), Ok(()));
        assert_eq!(
            vault_list_repository.change.take(),
            Some(ListChange::Deleted(id))
        );

        vault_list_repository.change_error = Some(io::ErrorKind::PermissionDenied);
        assert_eq!(
            remove_from_list(id, &vault_list_repository),
            Err(CantRemoveFromList::CantRemove)
        );
    }
}
