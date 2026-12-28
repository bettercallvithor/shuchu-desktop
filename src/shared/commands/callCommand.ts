import { invoke, type InvokeArgs } from "@tauri-apps/api/core";
import { error as logError } from "@tauri-apps/plugin-log";
import { type Answer, CantCallReasonId } from "@/shared/answer";

/**
 * Calls a Rust command and gives its answer. It never throws: a call that Tauri refuses is logged,
 * and gives an answer with the ID `CantCallReasonId.Unexpected`.
 *
 * @param command The name of the command in Rust.
 * @param args The command's parameters, by name. Without them, the command gets none.
 */
export async function callCommand<Value, Id extends string>(
  command: string,
  args?: InvokeArgs,
): Promise<Answer<Value, Id>> {
  try {
    return await invoke<Answer<Value, Id>>(command, args);
  } catch (error) {
    // There is nowhere else to report that the log failed.
    logError(`Can't call ${command}: ${error}`).catch(() => {});
    const text = "Shuchu couldn't do this. Try again.";
    return { ok: false, value: null, reason: { id: CantCallReasonId.Unexpected, text } };
  }
}
