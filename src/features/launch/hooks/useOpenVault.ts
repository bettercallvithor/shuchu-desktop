import { useRef } from "react";

/**
 * Answers a function that opens a vault. Calls made while one is still running are ignored.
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
    const vaultOpened = await tryOpenVault(path);
    opening.current = false;
    if (vaultOpened) onVaultOpened();
  };
}
