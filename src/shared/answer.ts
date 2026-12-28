/** Why a command can't be called. Any command's reason can have it, besides the command's own. */
export enum CantCallReasonId {
  /** Tauri refused the call, so Rust never ran. */
  Unexpected = "unexpected",
}

/** Why a command failed. */
export type Reason<Id extends string> = {
  /** What decides what to do next. The names are the same as in Rust. */
  id: Id;
  /** What the user reads. */
  text: string;
};

/** What every command gives: a value, or the reason why there is none. */
export type Answer<Value, Id extends string> =
  | { ok: true; value: Value; reason: null }
  | { ok: false; value: null; reason: Reason<Id | CantCallReasonId> };
