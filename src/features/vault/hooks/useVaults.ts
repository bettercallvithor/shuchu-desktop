import { useEffect, useState } from "react";
import { listVaults, type ListedVault } from "@/features/vault/commands/listVaults";
import { CantOpenVaultId, openVault } from "@/features/vault/commands/openVault";
import { pickFolder } from "@/features/vault/commands/pickFolder";
import { removeFromList } from "@/features/vault/commands/removeFromList";
import { setUpVault } from "@/features/vault/commands/setUpVault";
import { CantCallReasonId, type Reason } from "@/shared/answer";
import { showErrorDialog } from "@/shared/commands/showErrorDialog";
import { showYesNoDialog } from "@/shared/commands/showYesNoDialog";

const cantOpenTitle = "This folder can't be opened";
const cantRemoveTitle = "This vault can't be removed from the list";

/**
 * Loads the list of vaults when the app starts, and gives:
 *
 * - `vaults`: the vaults on the list. It has no value until Rust answers, so the wrong start page
 *   never flashes.
 * - `tryOpenVault`: opens the vault with this path, or a folder that the user chooses when there is
 *   no path. It answers whether a vault was opened, after the user closes any dialog.
 * - `tryRemoveVault`: asks whether to remove this vault from the list, and removes it after a yes.
 *   It answers whether the vault was removed, after the user closes any dialog.
 */
export function useVaults() {
  const [vaults, setVaults] = useState<ListedVault[]>();

  async function loadVaults() {
    const answer = await listVaults();
    if (answer.ok) {
      setVaults(answer.value);
      return;
    }

    setVaults([]); // First, so the message shows on top of the first launch page.
    await showErrorDialog("Your list of vaults can't be read", answer.reason);
  }

  async function tryOpenVault(listedPath?: string) {
    const path = listedPath ?? (await chooseFolder());
    if (path === null) return false;

    let answer = await openVault(path);
    if (answer.reason?.id === CantOpenVaultId.NotAVault) {
      const wasSetUp = await offerToSetUp(path);
      if (!wasSetUp) return false;
      answer = await openVault(path);
    }
    if (answer.ok) return true;

    await showCantOpen(path, answer.reason);
    return false;
  }

  /** Gives the path of the folder that the user chooses, or `null` when there is none to open. */
  async function chooseFolder() {
    const answer = await pickFolder();
    if (answer.ok) return answer.value;

    await showErrorDialog(cantOpenTitle, answer.reason);
    return null;
  }

  /**
   * Sets the folder up as a vault, if the user wants to, and says why when it can't be. It answers
   * whether the folder was set up.
   */
  async function offerToSetUp(path: string) {
    const question = await showYesNoDialog("Shuchu", "Use this folder as a vault?");
    if (!question.ok) {
      await showErrorDialog(cantOpenTitle, question.reason);
      return false;
    }

    const wantsToSetUp = question.value;
    if (!wantsToSetUp) return false;

    const answer = await setUpVault(path);
    if (answer.ok) return true;

    await showErrorDialog(cantOpenTitle, answer.reason);
    return false;
  }

  /** Says why the folder can't be opened, and offers to remove it if it's a vault on the list. */
  async function showCantOpen(path: string, reason: Reason<CantOpenVaultId | CantCallReasonId>) {
    // By its path, because the ID of a vault that can't be opened may be impossible to read.
    const listedVault = vaults?.find((vault) => vault.path === path);
    
    // An unexpected problem is in Shuchu, so removing the vault wouldn't help.
    if (!listedVault || reason.id === CantCallReasonId.Unexpected) {
      await showErrorDialog(cantOpenTitle, reason);
      return;
    }

    const choice = await showErrorDialog(cantOpenTitle, reason, ["Remove from list", "Keep"]);
    const wantsToRemove = choice.ok && choice.value;
    if (wantsToRemove) await removeVault(listedVault.id);
  }

  async function tryRemoveVault(vault: ListedVault) {
    const question = await showYesNoDialog(
      "Shuchu",
      `Remove "${vault.name}" from the list?\n\nNothing in its folder changes. Open the folder again to bring it back.`,
    );
    if (!question.ok) {
      await showErrorDialog(cantRemoveTitle, question.reason);
      return false;
    }

    const wantsToRemove = question.value;
    if (!wantsToRemove) return false;

    return removeVault(vault.id);
  }

  /** Removes the vault without asking, and answers whether it was removed. */
  async function removeVault(id: string) {
    const answer = await removeFromList(id);
    if (answer.ok) {
      await loadVaults();
      return true;
    }

    await showErrorDialog(cantRemoveTitle, answer.reason);
    return false;
  }

  useEffect(() => {
    loadVaults();
  }, []);

  return { vaults, tryOpenVault, tryRemoveVault };
}
