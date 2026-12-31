use std::{
    io,
    path::{Path, PathBuf},
};

use time::OffsetDateTime;
use uuid::Uuid;

use super::{vault_list::add_to_list, vault_path::shown_path};
use crate::{
    features::vault::{
        contexts::CurrentVaultContext,
        domains::{CantOpenVault, Vault},
        dtos::{CantPickFolder, CantSetUpVault, OpenedVaultDto},
        repositories::{VaultListRepository, VaultRepository},
    },
    shared::answer::NoReasonId,
};

/// Checks that the path of the chosen folder can be written as text and gives it, or gives nothing
/// when no folder was chosen.
///
/// # Arguments
///
/// - `folder`: the folder that came back from the folder picker. There is none when the user
///   cancels.
pub(crate) fn folder_path_as_text(
    folder: Option<PathBuf>,
) -> Result<Option<String>, CantPickFolder> {
    let Some(folder) = folder else {
        log::info!("No folder came back from the folder picker");
        return Ok(None);
    };

    let Some(path) = folder.to_str() else {
        log::error!(
            "Can't open the folder {}: its path isn't valid text",
            folder.display()
        );
        return Err(CantPickFolder::PathIsNotText);
    };

    Ok(Some(path.into()))
}

/// Opens the vault in the folder with this path, keeps it as the opened one, puts it on the list and
/// gives its paths. When the folder isn't a vault yet, nothing changes and no error is logged,
/// because React asks the user what to do next. A problem with the list never keeps the vault from
/// opening.
///
/// # Arguments
///
/// - `path`: the full path of the folder to open.
/// - `home_folder`: the user's home folder, shown as `~` in the path to show. Without it, that path
///   is whole.
/// - `vault_repository`: reads the folder.
/// - `vault_list_repository`: the list that gets the opened vault.
/// - `current_vault_context`: where the opened vault's path is kept. It only changes when a vault
///   is opened.
pub(crate) fn open_vault(
    path: &str,
    home_folder: Option<&Path>,
    vault_repository: &impl VaultRepository,
    vault_list_repository: &impl VaultListRepository,
    current_vault_context: &CurrentVaultContext,
) -> Result<OpenedVaultDto, CantOpenVault> {
    let folder = Path::new(path);
    let saved_vault = vault_repository.read(folder).map_err(|error| {
        log::error!("Can't open the folder {path}: {error}");
        match error.kind() {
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
        }
    })?;

    let Some(vault) = saved_vault else {
        return Err(CantOpenVault::NotAVault);
    };

    current_vault_context.set(path.into());
    add_to_list(vault.id, path, vault_list_repository);
    Ok(OpenedVaultDto {
        path: path.into(),
        shown_path: shown_path(folder, home_folder),
    })
}

/// Closes the opened vault. Nothing in its folder or on the list changes, and it never fails.
///
/// # Arguments
///
/// - `current_vault_context`: where the opened vault's path is kept.
pub(crate) fn close_vault(current_vault_context: &CurrentVaultContext) -> Result<(), NoReasonId> {
    current_vault_context.clear();
    Ok(())
}

/// Sets up the folder with this path as a vault, without opening it.
///
/// # Arguments
///
/// - `path`: the full path of the folder, which isn't a vault yet.
/// - `vault_repository`: sets the folder up.
pub(crate) fn set_up_vault(
    path: &str,
    vault_repository: &impl VaultRepository,
) -> Result<(), CantSetUpVault> {
    let new_vault = Vault {
        id: Uuid::new_v4(),
        created_date: OffsetDateTime::now_utc().truncate_to_second(),
    };
    vault_repository
        .set_up(Path::new(path), &new_vault)
        .map_err(|error| {
            log::error!("Can't set up the folder {path} as a vault: {error}");
            CantSetUpVault::CantSetUp
        })
}

#[cfg(test)]
mod tests {
    use std::{cell::Cell, ffi::OsString, path::MAIN_SEPARATOR};

    use super::*;
    use crate::features::vault::repositories::{FakeVaultListRepository, FakeVaultRepository};

    /// Opens the folder "studies" of the home folder "ana", and gives the result and the opened vault.
    fn call_open_vault(
        vault_repository: &FakeVaultRepository,
        vault_list_repository: &FakeVaultListRepository,
    ) -> (Result<OpenedVaultDto, CantOpenVault>, Option<PathBuf>) {
        let current_vault_context = CurrentVaultContext::default();

        let result = open_vault(
            "ana/studies",
            Some(Path::new("ana")),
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
    fn folder_path_as_text_gives_the_path_or_the_reason() {
        for (folder, result) in [
            (Some("studies".into()), Ok(Some("studies".into()))),
            // The user canceled.
            (None, Ok(None)),
            (
                Some(path_that_isnt_text()),
                Err(CantPickFolder::PathIsNotText),
            ),
        ] {
            assert_eq!(folder_path_as_text(folder), result);
        }
    }

    #[test]
    fn open_vault_when_the_list_cant_be_saved_opens_the_vault() {
        let vault_repository = FakeVaultRepository {
            is_vault: true,
            ..Default::default()
        };
        let vault_list_repository = FakeVaultListRepository {
            change_error: Some(io::ErrorKind::PermissionDenied),
            ..Default::default()
        };
        let opened_vault = OpenedVaultDto {
            path: "ana/studies".into(),
            shown_path: format!("~{MAIN_SEPARATOR}studies"),
        };

        assert_eq!(
            call_open_vault(&vault_repository, &vault_list_repository),
            (Ok(opened_vault), Some("ana/studies".into()))
        );
    }

    #[test]
    fn open_vault_when_it_isnt_a_vault_changes_nothing() {
        let vault_repository = FakeVaultRepository::default();
        let vault_list_repository = FakeVaultListRepository::default();

        assert_eq!(
            call_open_vault(&vault_repository, &vault_list_repository),
            (Err(CantOpenVault::NotAVault), None)
        );
        assert!(!vault_repository.was_set_up.get());
        assert_eq!(vault_list_repository.change.take(), None);
    }

    #[test]
    fn open_vault_when_the_folder_cant_be_read_gives_the_reason() {
        use CantOpenVault::{Damaged, NoPermission, NotFound, Other};
        use io::ErrorKind;

        for (error, reason) in [
            (ErrorKind::PermissionDenied.into(), NoPermission),
            (ErrorKind::NotFound.into(), NotFound),
            (ErrorKind::InvalidData.into(), Damaged),
            (io::Error::other("Busy (os error 16)"), Other("Busy".into())),
        ] {
            let vault_repository = FakeVaultRepository {
                error: Cell::new(Some(error)),
                ..Default::default()
            };
            let vault_list_repository = FakeVaultListRepository::default();

            assert_eq!(
                call_open_vault(&vault_repository, &vault_list_repository),
                (Err(reason), None)
            );
            assert_eq!(vault_list_repository.change.take(), None);
        }
    }

    #[test]
    fn close_vault_keeps_no_vault_open() {
        let current_vault_context = CurrentVaultContext::default();
        current_vault_context.set("studies".into());

        assert_eq!(close_vault(&current_vault_context), Ok(()));
        assert_eq!(current_vault_context.path(), None);
    }

    #[test]
    fn set_up_vault_sets_the_folder_up_or_gives_the_reason() {
        for (set_up_error, result) in [
            (None, Ok(())),
            (
                Some(io::ErrorKind::PermissionDenied),
                Err(CantSetUpVault::CantSetUp),
            ),
        ] {
            let vault_repository = FakeVaultRepository {
                set_up_error,
                ..Default::default()
            };
            let works = result.is_ok();

            assert_eq!(set_up_vault("studies", &vault_repository), result);
            assert_eq!(vault_repository.was_set_up.get(), works);
        }
    }
}
