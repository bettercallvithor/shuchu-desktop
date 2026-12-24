#[derive(Debug, PartialEq)]
pub(super) enum CantOpenVault {
    NoPermission,
    NotFound,

    /// Anything else, with the system's error.
    Other(String),
}
