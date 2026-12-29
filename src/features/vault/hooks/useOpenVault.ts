import { useActionLock } from "@/shared/hooks/useActionLock";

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
  const runLocked = useActionLock();

  return (path?: string) =>
    runLocked(async () => {
      const vaultOpened = await tryOpenVault(path);
      if (vaultOpened) onVaultOpened();
    });
}
