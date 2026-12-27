use std::{fs, path::PathBuf};

use tempfile::TempDir;

/// The app with real files, in a temporary folder that is deleted at the end of the test. Each
/// feature adds the steps that other features need, in its own integration tests.
pub(super) struct TestApp {
    temp_dir: TempDir,
}

impl TestApp {
    /// Starts with nothing saved, as when the app is used for the first time.
    pub(super) fn new() -> Self {
        Self {
            temp_dir: TempDir::new().unwrap(),
        }
    }

    /// The folder where the app saves its own data. It doesn't exist until the app saves something.
    pub(super) fn app_data_folder(&self) -> PathBuf {
        self.temp_dir.path().join("app-data")
    }

    /// Creates an empty folder, as the user does outside Shuchu.
    ///
    /// # Arguments
    ///
    /// - `name`: the folder's name inside the test's temporary folder. No folder there can have it
    ///   yet.
    pub(super) fn create_folder(&self, name: &str) -> PathBuf {
        let folder = self.temp_dir.path().join(name);
        fs::create_dir(&folder).unwrap();
        folder
    }
}
