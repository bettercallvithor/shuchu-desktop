import { callCommand } from "@/shared/commands/callCommand";

/** Why a folder can't be set up as a vault. The names are the same as in Rust. */
export enum CantSetUpVault {
  CantSetUp = "cantSetUp",
}

/**
 * Sets a folder up as a vault, without opening it.
 *
 * @param path The full path of the folder, which isn't a vault yet.
 */
export function setUpVault(path: string) {
  return callCommand<null, CantSetUpVault>("set_up_vault", { path });
}
