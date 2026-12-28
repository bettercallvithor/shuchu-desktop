import { callCommand } from "@/shared/commands/callCommand";

/** Why the chosen folder can't be given. The names are the same as in Rust. */
export enum CantPickFolder {
  PathIsNotText = "pathIsNotText",
}

/** Lets the user choose a folder, and gives its full path, or `null` if they cancel. */
export function pickFolder() {
  return callCommand<string | null, CantPickFolder>("pick_folder");
}
