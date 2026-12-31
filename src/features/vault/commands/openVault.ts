import { callCommand } from "@/shared/commands/callCommand";

/** The vault that was just opened, as Rust sends it. */
export type OpenedVault = {
  /** The full path of the vault's folder. */
  path: string;
  /** The path as the user sees it, with `~` for the home folder. */
  shownPath: string;
};

/** Why a folder can't be opened. The names are the same as in Rust. */
export enum CantOpenVaultId {
  NoPermission = "noPermission",
  NotFound = "notFound",
  NotAVault = "notAVault",
  Damaged = "damaged",
  Other = "other",
}

/**
 * Opens a vault from its folder, and gives its paths. The reason `NotAVault` means that the folder
 * isn't set up as a vault yet, and that nothing changed.
 *
 * @param path The full path of the folder.
 */
export function openVault(path: string) {
  return callCommand<OpenedVault, CantOpenVaultId>("open_vault", { path });
}
