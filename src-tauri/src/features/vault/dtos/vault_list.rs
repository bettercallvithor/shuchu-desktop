use serde::Serialize;
use time::OffsetDateTime;
use uuid::Uuid;

/// What React gets for each vault on the list.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct ListedVaultDto {
    /// Tells the vaults on the list apart, even when they have the same name.
    pub(in crate::features::vault) id: Uuid,

    pub(in crate::features::vault) name: String,

    /// The full path of the vault's folder, which React sends back to open the vault.
    pub(in crate::features::vault) path: String,

    /// The path as the user sees it, which starts with `~` inside the home folder.
    pub(in crate::features::vault) shown_path: String,

    /// When the vault was last opened, in UTC.
    #[serde(with = "time::serde::rfc3339")]
    pub(in crate::features::vault) last_opened: OffsetDateTime,
}

/// Why the vaults on the list can't be given. Its values are also the IDs that React gets.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) enum CantListVaults {
    CantReadList,
}

/// Why a vault can't be removed from the list. Its values are also the IDs that React gets.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) enum CantRemoveFromList {
    CantRemove,
}
