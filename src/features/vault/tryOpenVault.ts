import { invoke } from "@tauri-apps/api/core";

/**
 * Lets the user choose a folder, and answers whether it was opened as a vault.
 * Rust shows the folder picker and keeps the chosen path.
 */
export function tryOpenVault() {
  return invoke<boolean>("try_open_vault");
}
