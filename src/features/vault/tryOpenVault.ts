import { invoke } from "@tauri-apps/api/core";

/**
 * Opens a vault, and answers whether it was opened.
 *
 * @param path The full path of the vault's folder. Without it, the user chooses a folder.
 */
export function tryOpenVault(path?: string) {
  return invoke<boolean>("try_open_vault", { path });
}
