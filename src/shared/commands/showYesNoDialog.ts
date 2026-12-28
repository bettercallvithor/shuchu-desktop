import { callCommand } from "@/shared/commands/callCommand";

/**
 * Asks the user a yes or no question. The answer's value says whether they chose **Yes**.
 *
 * @param title The title of the dialog.
 * @param text The question. Closing the dialog counts as **No**.
 */
export function showYesNoDialog(title: string, text: string) {
  return callCommand<boolean, never>("show_yes_no_dialog", { title, text });
}
