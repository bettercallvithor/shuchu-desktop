use serde::{Deserialize, Serialize};
use time::OffsetDateTime;
use uuid::Uuid;

/// The folder the user chose for their studies.
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Vault {
    /// Stays the same when the folder is moved or renamed.
    pub(crate) id: Uuid,

    /// When the folder was set up as a vault, in UTC.
    #[serde(with = "time::serde::rfc3339")]
    pub(crate) created_date: OffsetDateTime,
}

#[derive(Debug, PartialEq)]
pub(crate) enum CantOpenVault {
    NoPermission,
    NotFound,

    /// The folder's path isn't valid text, so it can't be saved.
    PathIsNotText,

    /// The folder is a vault, but what Shuchu saved about it isn't valid.
    Damaged,

    /// The folder can be read, but not set up as a vault.
    CantSetUp,

    /// Anything else, with the system's text.
    Other(String),
}
