import { callCommand } from "@/shared/commands/callCommand";

/** Why a folder can't be opened. The names are the same as in Rust. */
export enum CantOpenVaultId {
  NoPermission = "noPermission",
  NotFound = "notFound",
  NotAVault = "notAVault",
  Damaged = "damaged",
  Other = "other",
}

/**
 * Opens a vault from its folder. The reason `NotAVault` means that the folder isn't set up as a
 * vault yet, and that nothing changed.
 *
 * @param path The full path of the folder.
 */
export function openVault(path: string) {
  return callCommand<null, CantOpenVaultId>("open_vault", { path });
}
