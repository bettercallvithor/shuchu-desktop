use serde::Serialize;

/// What React gets for the vault that was just opened.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct OpenedVaultDto {
    /// The full path of the vault's folder.
    pub(in crate::features::vault) path: String,

    /// The path as the user sees it, which starts with `~` inside the home folder.
    pub(in crate::features::vault) shown_path: String,
}

/// The ID that React gets for each reason why a folder can't be opened.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) enum CantOpenVaultId {
    NoPermission,
    NotFound,
    NotAVault,
    Damaged,
    Other,
}

/// Why the chosen folder can't be given. Its values are also the IDs that React gets.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) enum CantPickFolder {
    /// The folder's path isn't valid text, so it can't be saved.
    PathIsNotText,
}

/// Why a folder can't be set up as a vault. Its values are also the IDs that React gets.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) enum CantSetUpVault {
    CantSetUp,
}
