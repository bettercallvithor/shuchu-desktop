use std::{env, fs, path::PathBuf, process};

use super::{domain::CantOpenVault, repositories::OpenedVault, services::open_chosen_folder};

/// A temporary folder with one file, deleted at the end of the test.
struct TempFolder(PathBuf);

impl TempFolder {
    fn new() -> Self {
        let folder = Self(env::temp_dir().join(format!("shuchu-{}", process::id())));
        fs::create_dir(&folder.0).unwrap();
        fs::write(folder.0.join("notes.txt"), "notes").unwrap();
        folder
    }

    fn contents(&self) -> Vec<(PathBuf, String)> {
        fs::read_dir(&self.0)
            .unwrap()
            .map(|entry| entry.unwrap().path())
            .map(|path| (path.clone(), fs::read_to_string(path).unwrap()))
            .collect()
    }
}

impl Drop for TempFolder {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

#[test]
fn opens_a_folder_without_changing_it_and_keeps_it_when_the_next_is_missing() {
    let folder = TempFolder::new();
    let before = folder.contents();
    let vault = OpenedVault::default();

    assert_eq!(open_chosen_folder(Some(folder.0.clone()), &vault), Ok(true));
    assert_eq!(vault.path(), Some(folder.0.clone()));
    assert_eq!(folder.contents(), before);

    let missing = folder.0.join("missing");
    assert_eq!(
        open_chosen_folder(Some(missing), &vault),
        Err(CantOpenVault::NotFound)
    );
    assert_eq!(vault.path(), Some(folder.0.clone()));
}
