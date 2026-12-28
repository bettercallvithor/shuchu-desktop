use std::{
    fs,
    path::{Path, PathBuf},
};

use super::{
    contexts::CurrentVaultContext,
    domains::CantOpenVault,
    repositories::{FileVaultListRepository, FileVaultRepository, VaultListRepository},
    services,
};
use crate::features::test_app::TestApp;

impl TestApp {
    /// Gives the folder of a new vault on the list. The real services set it up and then open it, as
    /// when the user chooses an empty folder and says yes to using it as a vault.
    ///
    /// # Arguments
    ///
    /// - `name`: the name of the vault's folder, which tells it apart from the test's other vaults.
    pub(crate) fn create_vault(&self, name: &str) -> PathBuf {
        let folder = self.create_folder(name);
        services::set_up_vault_by_folder_path(folder.to_str().unwrap(), &FileVaultRepository)
            .unwrap();
        call_open_vault_by_folder_path_and_set_context(self, &folder).unwrap();
        folder
    }
}

/// Opens the folder as the command does.
fn call_open_vault_by_folder_path_and_set_context(
    app: &TestApp,
    folder: &Path,
) -> Result<(), CantOpenVault> {
    services::open_vault_by_folder_path_and_set_context(
        folder.to_str().unwrap(),
        &FileVaultRepository,
        &vault_list_repository(app),
        &CurrentVaultContext::default(),
    )
}

/// The folders of the vaults on the saved list, in order.
fn listed_folders(app: &TestApp) -> Vec<PathBuf> {
    let vault_list = vault_list_repository(app).read().unwrap();
    let folders = vault_list.vaults.into_iter().map(|vault| vault.path.into());
    folders.collect()
}

fn vault_list_repository(app: &TestApp) -> FileVaultListRepository {
    FileVaultListRepository {
        folder: Ok(app.app_data_folder()),
    }
}

/// The names of everything in the folder.
fn names_in(folder: &Path) -> Vec<String> {
    let entries = fs::read_dir(folder).unwrap();
    entries
        .map(|entry| entry.unwrap().file_name().into_string().unwrap())
        .collect()
}

#[test]
fn open_vault_by_folder_path_and_set_context_when_the_vault_was_just_set_up_lists_it() {
    let app = TestApp::new();
    let studies = app.create_vault("studies");

    assert_eq!(names_in(&studies), ["vault.json"]);
    assert_eq!(listed_folders(&app), [studies]);
}

#[test]
fn open_vault_by_folder_path_and_set_context_when_the_folder_was_renamed_lists_it_once_with_its_new_path()
 {
    let app = TestApp::new();
    let music = app.create_vault("music");
    let songs = music.with_file_name("songs");
    fs::rename(&music, &songs).unwrap();

    let opened = call_open_vault_by_folder_path_and_set_context(&app, &songs);
    assert_eq!(opened, Ok(()));
    assert_eq!(listed_folders(&app), [songs]);
}

#[test]
fn remove_from_list_when_the_vault_is_damaged_removes_it_only_from_the_list() {
    let app = TestApp::new();
    let studies = app.create_vault("studies");
    let music = app.create_vault("music");
    let music_file = music.join("vault.json");
    fs::write(&music_file, "damaged").unwrap();

    let opened = call_open_vault_by_folder_path_and_set_context(&app, &music);
    assert_eq!(opened, Err(CantOpenVault::Damaged));

    let vault_list_repository = vault_list_repository(&app);
    let listed_vaults = services::list_vaults(None, &vault_list_repository).unwrap();
    let listed_music = listed_vaults.iter().find(|vault| vault.name == "music");
    let removed = services::remove_from_list(listed_music.unwrap().id, &vault_list_repository);
    assert_eq!(removed, Ok(()));
    assert_eq!(listed_folders(&app), [studies]);
    assert_eq!(names_in(&music), ["vault.json"]);
    assert_eq!(fs::read_to_string(&music_file).unwrap(), "damaged");
}
