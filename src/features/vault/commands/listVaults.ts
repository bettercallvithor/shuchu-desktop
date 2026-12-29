import { callCommand } from "@/shared/commands/callCommand";

/** A vault on the list, as Rust sends it. */
export type ListedVault = {
  id: string;
  name: string;
  /** The full path, which opens the vault. */
  path: string;
  /** The path as the user sees and searches it, with `~` for the home folder. */
  shownPath: string;
  /** RFC 3339 text, in UTC. */
  lastOpened: string;
};

/** Why the vaults on the list can't be given. The names are the same as in Rust. */
export enum CantListVaults {
  CantReadList = "cantReadList",
}

/** Gives the vaults on the list, from the most to the least recently opened. */
export function listVaults() {
  return callCommand<ListedVault[], CantListVaults>("list_vaults");
}
