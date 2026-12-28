import { error as logError } from "@tauri-apps/plugin-log";
import { useRef } from "react";
import { unexpectedReason } from "@/shared/answer";
import { showErrorDialog } from "@/shared/commands/showErrorDialog";

/**
 * Answers a function that opens a vault. Calls made while one is still running are ignored. When
 * `tryOpenVault` throws, the error is logged and the user reads that something went wrong.
 *
 * @param tryOpenVault Opens the vault with this path, or a folder that the user chooses when there
 * is no path, and answers whether it was opened.
 * @param onVaultOpened Called after a vault is opened.
 */
export function useOpenVault(
  tryOpenVault: (path?: string) => Promise<boolean>,
  onVaultOpened: () => void,
) {
  const opening = useRef(false);

  return async (path?: string) => {
    // Not `disabled`, which would change the card's look and take its focus away.
    if (opening.current) return;
    opening.current = true;
    try {
      const vaultOpened = await tryOpenVault(path);
      if (vaultOpened) onVaultOpened();
    } catch (error) {
      // There is nowhere else to report that the log failed.
      logError(`Can't open a vault: ${error}`).catch(() => {});
      await showErrorDialog("Something went wrong", unexpectedReason);
    } finally {
      opening.current = false;
    }
  };
}
