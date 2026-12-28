import { callCommand } from "@/shared/commands/callCommand";
import { showError } from "@/shared/commands/showError";

/**
 * Asks the user a yes or no question, and answers whether they chose **Yes**. When the dialog can't
 * be shown, it says that something went wrong and answers `false`.
 *
 * @param title The title of the dialog.
 * @param text The question. Closing the dialog counts as **No**.
 */
export async function showYesNoDialog(title: string, text: string) {
  const answer = await callCommand<boolean, never>("show_yes_no_dialog", { title, text });
  if (answer.ok) return answer.value;

  await showError(title, answer.reason);
  return false;
}
