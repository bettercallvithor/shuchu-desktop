import { callCommand } from "@/shared/commands/callCommand";

/** Why a vault can't be removed from the list. The names are the same as in Rust. */
export enum CantRemoveFromList {
  CantRemove = "cantRemove",
}

/**
 * Removes a vault from the list. Nothing in its folder changes.
 *
 * @param id The vault's ID, as `listVaults` gives it.
 */
export function removeFromList(id: string) {
  return callCommand<null, CantRemoveFromList>("remove_from_list", { id });
}
