import { callCommand } from "@/shared/commands/callCommand";

/** A vault on the list, as Rust sends it. */
export type ListedVault = {
  id: string;
  name: string;
  path: string;
  shownPath: string;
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
