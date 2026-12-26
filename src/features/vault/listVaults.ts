import { invoke } from "@tauri-apps/api/core";

/** A vault on the list, as Rust sends it. */
export type ListedVault = {
  id: string;
  name: string;
  path: string;
  shownPath: string;
  lastOpened: string;
};

/**
 * Gives the vaults on the list, from the most to the least recently opened, or an empty list if it
 * can't be read.
 */
export function listVaults() {
  return invoke<ListedVault[]>("list_vaults");
}
