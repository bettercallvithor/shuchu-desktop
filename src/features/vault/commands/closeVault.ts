import { callCommand } from "@/shared/commands/callCommand";

/** Closes the opened vault. */
export function closeVault() {
  return callCommand<null, never>("close_vault");
}
