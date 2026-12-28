use std::path::{MAIN_SEPARATOR, Path};

use time::OffsetDateTime;
use uuid::Uuid;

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

/// The path as the user sees it, with `~` instead of the home folder.
fn shown_path(vault_folder: &Path, home_folder: Option<&Path>) -> String {
    let full_path = vault_folder.display().to_string();
    let Some(home_folder) = home_folder else {
        return full_path;
    };
    let Ok(path_inside_home) = vault_folder.strip_prefix(home_folder) else {
        return full_path;
    };

    let is_home_folder = path_inside_home.as_os_str().is_empty();
    if is_home_folder {
        return "~".into();
    }
    format!("~{MAIN_SEPARATOR}{}", path_inside_home.display())
}

#[cfg(test)]
mod tests {
    use std::{io, path::MAIN_SEPARATOR_STR};

    use super::*;
    use crate::features::vault::repositories::{FakeVaultListRepository, ListChange};

    #[test]
    fn list_vaults_gives_names_and_shown_paths() {
        let root = Path::new(MAIN_SEPARATOR_STR);
        let home = root.join("ana");
        let another_folder = root.join("anabel");
        let full_path = |folder: &Path| folder.to_str().unwrap().to_string();
        let studies_in_home = format!("~{MAIN_SEPARATOR_STR}Studies");

        for (folder, name, shown_path) in [
            (home.join("Studies"), "Studies", studies_in_home),
            (home.clone(), "ana", "~".into()),
            (another_folder.clone(), "anabel", full_path(&another_folder)),
            (root.into(), MAIN_SEPARATOR_STR, full_path(root)),
        ] {
            let vault_list_repository = FakeVaultListRepository {
                folders: vec![folder.clone()],
                ..Default::default()
            };

            let vaults = list_vaults(Some(&home), &vault_list_repository).unwrap();
            assert_eq!(vaults[0].name, name);
            assert_eq!(vaults[0].shown_path, shown_path);

            let vaults_without_home = list_vaults(None, &vault_list_repository).unwrap();
            assert_eq!(vaults_without_home[0].shown_path, full_path(&folder));
        }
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
