use std::{io, path::PathBuf};

use time::OffsetDateTime;
use uuid::Uuid;

use super::vault_list::{add_to_list, list_vaults, remove_from_list};
use crate::features::vault::{
    contexts::CurrentVaultContext,
    domains::{CantOpenVault, Vault},
    repositories::{VaultListRepository, VaultRepository},
};

/// Keeps the chosen folder as the opened vault, puts it on the list of vaults, and answers whether
/// it was opened. A problem with the list never keeps the vault from opening.
///
/// # Arguments
///
/// - `folder`: the folder to open. There is none when none came back from the folder picker, as
///   when the user cancels, and then nothing is opened.
/// - `confirm_set_up`: asks whether to use a folder that isn't a vault yet as one. It's set up only
///   after a yes.
/// - `confirm_remove`: asks whether to remove a vault on the list that can't be opened, and gets
///   the reason why it can't. It's removed from the list only after a yes.
/// - `vault_repository`: reads the folder, and sets it up as a vault.
/// - `vault_list_repository`: the list that gets the opened vault, or loses the one that the user
///   removes.
/// - `current_vault_context`: where the opened vault's path is kept. It only changes when a vault
///   is opened.
pub(crate) fn open_chosen_folder(
    folder: Option<PathBuf>,
    confirm_set_up: impl FnOnce() -> bool,
    confirm_remove: impl FnOnce(&CantOpenVault) -> bool,
    vault_repository: &impl VaultRepository,
    vault_list_repository: &impl VaultListRepository,
    current_vault_context: &CurrentVaultContext,
) -> Result<bool, CantOpenVault> {
    let Some(folder) = folder else {
        log::info!("No folder came back from the folder picker");
        return Ok(false);
    };

    let Some(path) = folder.to_str() else {
        log::error!(
            "Can't open the folder {}: its path isn't valid text",
            folder.display()
        );
        return Err(CantOpenVault::PathIsNotText);
    };

    let saved_vault = match vault_repository.read(&folder) {
        Ok(saved_vault) => saved_vault,
        Err(error) => {
            log::error!("Can't open the folder {}: {error}", folder.display());
            let reason = match error.kind() {
                io::ErrorKind::PermissionDenied => CantOpenVault::NoPermission,
                io::ErrorKind::NotFound => CantOpenVault::NotFound,
                io::ErrorKind::InvalidData => CantOpenVault::Damaged,
                _ => {
                    let error = error.to_string();
                    // Rust adds the error code after the system's text.
                    CantOpenVault::Other(match error.rsplit_once(" (os error ") {
                        Some((system_text, _)) => system_text.into(),
                        None => error,
                    })
                }
            };
            return offer_to_remove(path, reason, confirm_remove, vault_list_repository);
        }
    };

    let vault = match saved_vault {
        Some(vault) => vault,
        None => {
            if !confirm_set_up() {
                return Ok(false);
            }

            let new_vault = Vault {
                id: Uuid::new_v4(),
                created_date: OffsetDateTime::now_utc().truncate_to_second(),
            };
            vault_repository
                .set_up(&folder, &new_vault)
                .map_err(|error| {
                    log::error!(
                        "Can't set up the folder {} as a vault: {error}",
                        folder.display()
                    );
                    CantOpenVault::CantSetUp
                })?;
            new_vault
        }
    };

    current_vault_context.set(folder.clone());
    add_to_list(vault.id, path, vault_list_repository);
    Ok(true)
}

/// If the vault is on the list, asks whether to remove it, and answers that it wasn't opened.
/// Otherwise gives the reason back, because the user hasn't seen it yet.
fn offer_to_remove(
    path: &str,
    reason: CantOpenVault,
    confirm_remove: impl FnOnce(&CantOpenVault) -> bool,
    vault_list_repository: &impl VaultListRepository,
) -> Result<bool, CantOpenVault> {
    let listed_vaults = list_vaults(None, vault_list_repository);
    // Its ID may be impossible to read, so the path finds it.
    let Some(listed_vault) = listed_vaults.into_iter().find(|vault| vault.path == path) else {
        return Err(reason);
    };

    if confirm_remove(&reason) {
        remove_from_list(listed_vault.id, vault_list_repository);
    }
    Ok(false)
}

#[cfg(test)]
mod tests {
    use std::{cell::Cell, ffi::OsString};

    use super::*;
    use crate::features::vault::repositories::{
        FakeVaultListRepository, FakeVaultRepository, ListChange,
    };

    /// Calls the service with the answer to any question already chosen, or with no answer when there
    /// should be no question. Gives the result and the opened vault.
    fn call_open_chosen_folder(
        folder: Option<PathBuf>,
        answer: Option<bool>,
        vault_repository: &FakeVaultRepository,
        vault_list_repository: &FakeVaultListRepository,
    ) -> (Result<bool, CantOpenVault>, Option<PathBuf>) {
        let current_vault_context = CurrentVaultContext::default();
        let give_answer = || answer.expect("there should be no question");

        let result = open_chosen_folder(
            folder,
            give_answer,
            |_| give_answer(),
            vault_repository,
            vault_list_repository,
            &current_vault_context,
        );
        (result, current_vault_context.path())
    }

    /// A path that isn't valid text. Each system makes one in its own way.
    fn path_that_isnt_text() -> PathBuf {
        #[cfg(unix)]
        let path = {
            use std::os::unix::ffi::OsStringExt;
            OsString::from_vec(vec![0xff])
        };
        #[cfg(windows)]
        let path = {
            use std::os::windows::ffi::OsStringExt;
            OsString::from_wide(&[0xd800])
        };
        path.into()
    }

    #[test]
    fn open_chosen_folder_when_the_list_cant_be_saved_opens_the_vault() {
        let folder = Some(PathBuf::from("studies"));
        let vault_repository = FakeVaultRepository {
            is_vault: true,
            ..Default::default()
        };
        let vault_list_repository = FakeVaultListRepository {
            change_error: Some(io::ErrorKind::PermissionDenied),
            ..Default::default()
        };

        assert_eq!(
            call_open_chosen_folder(
                folder.clone(),
                None,
                &vault_repository,
                &vault_list_repository
            ),
            (Ok(true), folder)
        );
    }

    #[test]
    fn open_chosen_folder_when_the_path_isnt_text_gives_the_reason() {
        let folder = Some(path_that_isnt_text());
        let vault_repository = FakeVaultRepository::default();
        let vault_list_repository = FakeVaultListRepository::default();

        assert_eq!(
            call_open_chosen_folder(folder, None, &vault_repository, &vault_list_repository),
            (Err(CantOpenVault::PathIsNotText), None)
        );
        assert!(!vault_repository.was_set_up.get());
        assert_eq!(vault_list_repository.change.take(), None);
    }

    #[test]
    fn open_chosen_folder_when_it_isnt_a_vault_sets_it_up_only_after_a_yes() {
        let folder = Some(PathBuf::from("studies"));
        for (answer, opened_folder) in [(true, folder.clone()), (false, None)] {
            let vault_repository = FakeVaultRepository::default();
            let vault_list_repository = FakeVaultListRepository::default();

            assert_eq!(
                call_open_chosen_folder(
                    folder.clone(),
                    Some(answer),
                    &vault_repository,
                    &vault_list_repository
                ),
                (Ok(answer), opened_folder)
            );
            assert_eq!(vault_repository.was_set_up.get(), answer);
            let list_changed = vault_list_repository.change.take().is_some();
            assert_eq!(list_changed, answer);
        }
    }

    #[test]
    fn open_chosen_folder_when_the_set_up_fails_opens_nothing() {
        let folder = Some("studies".into());
        let vault_repository = FakeVaultRepository {
            set_up_error: Some(io::ErrorKind::PermissionDenied),
            ..Default::default()
        };
        let vault_list_repository = FakeVaultListRepository {
            // A yes to removing it would change the list.
            folders: vec!["studies".into()],
            ..Default::default()
        };

        assert_eq!(
            call_open_chosen_folder(
                folder,
                Some(true),
                &vault_repository,
                &vault_list_repository
            ),
            (Err(CantOpenVault::CantSetUp), None)
        );
        assert_eq!(vault_list_repository.change.take(), None);
    }

    #[test]
    fn open_chosen_folder_when_no_folder_is_chosen_changes_nothing() {
        let vault_repository = FakeVaultRepository::default();
        let vault_list_repository = FakeVaultListRepository::default();

        assert_eq!(
            call_open_chosen_folder(None, None, &vault_repository, &vault_list_repository),
            (Ok(false), None)
        );
        assert_eq!(vault_list_repository.change.take(), None);
    }

    #[test]
    fn open_chosen_folder_when_the_folder_cant_be_read_gives_the_reason() {
        use CantOpenVault::{Damaged, NoPermission, NotFound, Other};
        use io::ErrorKind;

        for (error, reason) in [
            (ErrorKind::PermissionDenied.into(), NoPermission),
            (ErrorKind::NotFound.into(), NotFound),
            (ErrorKind::InvalidData.into(), Damaged),
            (io::Error::other("Busy (os error 16)"), Other("Busy".into())),
        ] {
            let folder = Some("studies".into());
            let vault_repository = FakeVaultRepository {
                error: Cell::new(Some(error)),
                ..Default::default()
            };
            let vault_list_repository = FakeVaultListRepository::default();

            assert_eq!(
                call_open_chosen_folder(folder, None, &vault_repository, &vault_list_repository),
                (Err(reason), None)
            );
            assert_eq!(vault_list_repository.change.take(), None);
        }
    }

    #[test]
    fn open_chosen_folder_when_a_listed_vault_cant_be_opened_removes_it_only_after_a_yes() {
        let studies_id = Uuid::from_u128(1);
        for (answer, change) in [(true, Some(ListChange::Deleted(studies_id))), (false, None)] {
            let folder = Some("studies".into());
            let vault_repository = FakeVaultRepository {
                error: Cell::new(Some(io::ErrorKind::NotFound.into())),
                ..Default::default()
            };
            let vault_list_repository = FakeVaultListRepository {
                folders: vec!["music".into(), "studies".into()],
                ..Default::default()
            };

            assert_eq!(
                call_open_chosen_folder(
                    folder,
                    Some(answer),
                    &vault_repository,
                    &vault_list_repository
                ),
                (Ok(false), None)
            );
            assert_eq!(vault_list_repository.change.take(), change);
        }
    }
}
