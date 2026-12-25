use std::{io, path::PathBuf};

use super::{domain::CantOpenVault, repositories::VaultRepository};

/// Keeps the chosen folder as the opened vault, and answers whether there was one.
pub(super) fn open_chosen_folder(
    folder: Option<PathBuf>,
    vault: &impl VaultRepository,
) -> Result<bool, CantOpenVault> {
    let Some(folder) = folder else {
        log::info!("No folder came back from the folder picker");
        return Ok(false);
    };

    if let Err(error) = vault.check_readable(&folder) {
        log::error!("Can't open the folder {}: {error}", folder.display());
        return Err(reason(&error));
    }

    vault.set_opened(folder);
    Ok(true)
}

fn reason(error: &io::Error) -> CantOpenVault {
    match error.kind() {
        io::ErrorKind::PermissionDenied => CantOpenVault::NoPermission,
        io::ErrorKind::NotFound => CantOpenVault::NotFound,
        _ => CantOpenVault::Other(error.to_string()),
    }
}

#[cfg(test)]
mod tests {
    use std::{cell::RefCell, path::Path};

    use super::*;

    #[derive(Default)]
    struct FakeVault {
        error: Option<io::ErrorKind>,
        opened: RefCell<Option<PathBuf>>,
    }

    impl VaultRepository for FakeVault {
        fn check_readable(&self, _folder: &Path) -> io::Result<()> {
            self.error.map_or(Ok(()), |kind| Err(kind.into()))
        }

        fn set_opened(&self, folder: PathBuf) {
            self.opened.replace(Some(folder));
        }
    }

    #[test]
    fn keeps_the_chosen_folder() {
        let vault = FakeVault::default();

        assert_eq!(open_chosen_folder(Some("studies".into()), &vault), Ok(true));
        assert_eq!(vault.opened.take(), Some("studies".into()));
    }

    #[test]
    fn no_folder_changes_nothing() {
        let vault = FakeVault::default();

        assert_eq!(open_chosen_folder(None, &vault), Ok(false));
        assert_eq!(vault.opened.take(), None);
    }

    #[test]
    fn unreadable_folder_gives_the_reason_and_changes_nothing() {
        let other = io::ErrorKind::NotADirectory;

        for (error, reason) in [
            (io::ErrorKind::PermissionDenied, CantOpenVault::NoPermission),
            (io::ErrorKind::NotFound, CantOpenVault::NotFound),
            (other, CantOpenVault::Other(other.to_string())),
        ] {
            let vault = FakeVault {
                error: Some(error),
                ..Default::default()
            };

            assert_eq!(
                open_chosen_folder(Some("studies".into()), &vault),
                Err(reason)
            );
            assert_eq!(vault.opened.take(), None);
        }
    }
}
