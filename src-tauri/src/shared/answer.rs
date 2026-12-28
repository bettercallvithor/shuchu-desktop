use serde::Serialize;

/// What every command gives to React: a value, or the reason why there is none. It can only be
/// created from a `Result`, so it never has both.
#[derive(Serialize)]
pub(crate) struct Answer<Value, Id> {
    ok: bool,
    value: Option<Value>,
    reason: Option<Reason<Id>>,
}

/// Why a command failed.
#[derive(Serialize)]
pub(crate) struct Reason<Id> {
    /// The name that React decides by.
    pub(crate) id: Id,

    /// What the user reads.
    pub(crate) text: String,
}

impl<Value, Id, Error: Into<Reason<Id>>> From<Result<Value, Error>> for Answer<Value, Id> {
    fn from(result: Result<Value, Error>) -> Self {
        match result {
            Ok(value) => Self {
                ok: true,
                value: Some(value),
                reason: None,
            },
            Err(error) => Self {
                ok: false,
                value: None,
                reason: Some(error.into()),
            },
        }
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    #[derive(Serialize)]
    #[serde(rename_all = "camelCase")]
    enum TestId {
        CantCount,
    }

    #[test]
    fn from_gives_the_value_or_the_reason() {
        let count = |result: Result<u8, Reason<TestId>>| Answer::from(result);
        let reason = Reason {
            id: TestId::CantCount,
            text: "There are too many.".into(),
        };

        assert_eq!(
            json!(count(Ok(3))),
            json!({ "ok": true, "value": 3, "reason": null })
        );
        assert_eq!(
            json!(count(Err(reason))),
            json!({
                "ok": false,
                "value": null,
                "reason": { "id": "cantCount", "text": "There are too many." }
            })
        );
    }
}
