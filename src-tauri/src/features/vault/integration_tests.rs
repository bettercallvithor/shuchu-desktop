use std::{
    cell::Cell,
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

/// What the user does while a folder opens.
#[derive(PartialEq)]
enum Answer {
    /// Answers yes to the question.
    Yes,

    /// Answers nothing, because there should be no question.
    NoQuestion,
}

impl TestApp {
    /// Gives the folder of a new vault, set up and put on the list by the real service, as when the
    /// user chooses an empty folder and answers yes.
    ///
    /// # Arguments
    ///
    /// - `name`: the name of the vault's folder, which tells it apart from the test's other vaults.
    pub(crate) fn create_vault(&self, name: &str) -> PathBuf {
        let folder = self.create_folder(name);
        let opened = call_open_chosen_folder(self, &folder, Answer::Yes);
        assert_eq!(opened, Ok(true));
        folder
    }
}

/// Opens the folder as the command does, and answers whether it was opened. Fails the test if
/// there is a question when there should be none, or none when there should be one.
fn call_open_chosen_folder(
    app: &TestApp,
    folder: &Path,
    answer: Answer,
) -> Result<bool, CantOpenVault> {
    let asked = Cell::new(false);
    let say_yes = || {
        asked.set(true);
        true
    };

    let opened = services::open_chosen_folder(
        Some(folder.into()),
        say_yes,
        |_| say_yes(),
        &FileVaultRepository,
        &vault_list_repository(app),
        &CurrentVaultContext::default(),
    );
    assert_eq!(asked.get(), answer == Answer::Yes, "was there a question?");
    opened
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
fn open_chosen_folder_when_the_vault_was_just_set_up_opens_it_without_a_question() {
    let app = TestApp::new();
    let studies = app.create_vault("studies");
    assert_eq!(names_in(&studies), ["vault.json"]);

    let opened = call_open_chosen_folder(&app, &studies, Answer::NoQuestion);
    assert_eq!(opened, Ok(true));
}

#[test]
fn open_chosen_folder_when_the_folder_was_renamed_lists_it_once_with_its_new_path() {
    let app = TestApp::new();
    let music = app.create_vault("music");
    let songs = music.with_file_name("songs");
    fs::rename(&music, &songs).unwrap();

    let opened = call_open_chosen_folder(&app, &songs, Answer::NoQuestion);
    assert_eq!(opened, Ok(true));
    assert_eq!(listed_folders(&app), [songs]);
}

#[test]
fn open_chosen_folder_when_a_listed_vault_is_damaged_removes_it_only_from_the_list() {
    let app = TestApp::new();
    let studies = app.create_vault("studies");
    let music = app.create_vault("music");
    let music_file = music.join("vault.json");
    fs::write(&music_file, "damaged").unwrap();

    let opened = call_open_chosen_folder(&app, &music, Answer::Yes);
    assert_eq!(opened, Ok(false));
    assert_eq!(listed_folders(&app), [studies]);
    assert_eq!(names_in(&music), ["vault.json"]);
    assert_eq!(fs::read_to_string(&music_file).unwrap(), "damaged");
}
