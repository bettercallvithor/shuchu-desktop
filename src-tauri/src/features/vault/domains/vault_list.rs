use serde::{Deserialize, Serialize};
use time::OffsetDateTime;
use uuid::Uuid;

/// The vaults that the user opened, from the most to the least recently opened.
#[derive(Default, Serialize, Deserialize)]
pub(crate) struct VaultList {
    pub(crate) vaults: Vec<ListedVault>,
}

/// A vault on the list.
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct ListedVault {
    /// The same ID as in the vault itself.
    pub(crate) id: Uuid,

    /// The path of the vault's folder. It's text, so the list can always be saved.
    pub(crate) path: String,

    /// When the vault was last opened, in UTC.
    #[serde(with = "time::serde::rfc3339")]
    pub(crate) last_opened: OffsetDateTime,
}
