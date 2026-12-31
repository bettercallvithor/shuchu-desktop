use std::path::{MAIN_SEPARATOR, Path};

/// The path as the user sees it, with `~` instead of the home folder.
///
/// # Arguments
///
/// - `vault_folder`: the full path of the vault's folder.
/// - `home_folder`: the user's home folder. Without it, the path is shown whole.
pub(super) fn shown_path(vault_folder: &Path, home_folder: Option<&Path>) -> String {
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
    use std::path::MAIN_SEPARATOR_STR;

    use super::*;

    #[test]
    fn shown_path_shows_only_the_home_folder_as_a_tilde() {
        let root = Path::new(MAIN_SEPARATOR_STR);
        let home = root.join("ana");
        let studies = home.join("Studies");
        let another_folder = root.join("anabel");
        let full_path = |folder: &Path| folder.to_str().unwrap().to_string();
        let studies_in_home = format!("~{MAIN_SEPARATOR}Studies");

        for (folder, home_folder, result) in [
            (studies.as_path(), Some(home.as_path()), studies_in_home),
            (&home, Some(&home), "~".into()),
            (&another_folder, Some(&home), full_path(&another_folder)),
            (root, Some(&home), full_path(root)),
            (&studies, None, full_path(&studies)),
        ] {
            assert_eq!(shown_path(folder, home_folder), result);
        }
    }
}
