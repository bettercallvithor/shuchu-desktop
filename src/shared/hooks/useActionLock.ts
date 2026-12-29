import { error as logError } from "@tauri-apps/plugin-log";
import { useRef } from "react";
import { unexpectedReason } from "@/shared/answer";
import { showErrorDialog } from "@/shared/commands/showErrorDialog";

/**
 * Answers a function that runs an action and answers the action's result. Calls made while another
 * action is still running are ignored, not queued, and answer `undefined`. When the action throws,
 * the error is logged, the user reads that something went wrong, and the function answers
 * `undefined`.
 *
 * The function has one parameter, `action`, which is what to run.
 */
export function useActionLock() {
  const locked = useRef(false);

  return async <Result>(action: () => Promise<Result>): Promise<Result | undefined> => {
    // Not `disabled`, which would change the button's look and take its focus away.
    if (locked.current) return;
    locked.current = true;
    try {
      return await action();
    } catch (error) {
      // There is nowhere else to report that the log failed.
      logError(`An action failed: ${error}`).catch(() => {});
      await showErrorDialog("Something went wrong", unexpectedReason);
    } finally {
      locked.current = false;
    }
  };
}
