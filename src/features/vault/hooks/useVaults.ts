import { useEffect, useState } from "react";
import { closeVault } from "@/features/vault/commands/closeVault";
import { listVaults, type ListedVault } from "@/features/vault/commands/listVaults";
import { CantOpenVaultId, openVault, type OpenedVault } from "@/features/vault/commands/openVault";
import { pickFolder } from "@/features/vault/commands/pickFolder";
import { removeFromList } from "@/features/vault/commands/removeFromList";
import { setUpVault } from "@/features/vault/commands/setUpVault";
import { CantCallReasonId, type Reason } from "@/shared/answer";
import { showErrorDialog } from "@/shared/commands/showErrorDialog";
import { showYesNoDialog } from "@/shared/commands/showYesNoDialog";
import { useActionLock } from "@/shared/hooks/useActionLock";

const cantOpenTitle = "This folder can't be opened";
const cantRemoveTitle = "This vault can't be removed from the list";

/**
 * Loads the list of vaults when the app starts and when the opened vault is closed, and gives:
 *
 * - `vaults`: the vaults on the list. It has no value while Rust hasn't answered with the list, so
 *   neither the wrong start page nor an old list ever flashes.
 * - `openedVault`: the paths of the opened vault. It has no value when no vault is open.
 * - `openVault`: opens the vault with this `path`, or a folder that the user chooses when there is
 *   no path.
 * - `createVault`: opens a folder that the user chooses, and sets it up first, without asking, when
 *   it isn't a vault.
 * - `removeVault`: asks whether to remove this `vault` from the list, and removes it after a yes.
 *   It answers whether the vault was removed, or `undefined` when the call was ignored.
 * - `closeVault`: closes the opened vault.
 *
 * The last four share one lock, so calls made while one of them is still running are ignored.
 */
export function useVaults() {
  const [vaults, setVaults] = useState<ListedVault[]>();
  const [openedVault, setOpenedVault] = useState<OpenedVault>();
  const runLocked = useActionLock();

  async function loadVaults() {
    const answer = await listVaults();
    if (answer.ok) {
      setVaults(answer.value);
      return;
    }

    setVaults([]); // First, so the message shows on top of the first launch page.
    await showErrorDialog("Your list of vaults can't be read", answer.reason);
  }

  async function openListedOrChosen(listedPath?: string) {
    const path = listedPath ?? (await chooseFolder());
    if (path === null) return;

    await openFolder(path, offerToSetUp);
  }

  async function createInChosen() {
    const path = await chooseFolder();
    if (path === null) return;

    await openFolder(path, setUp);
  }

  async function openFolder(path: string, trySetUp: (path: string) => Promise<boolean>) {
    let answer = await openVault(path);
    if (answer.reason?.id === CantOpenVaultId.NotAVault) {
      const wasSetUp = await trySetUp(path);
      if (!wasSetUp) return;
      answer = await openVault(path);
    }
    if (answer.ok) {
      setOpenedVault(answer.value);
      return;
    }

    await showCantOpen(path, answer.reason);
  }

  async function closeOpened() {
    const answer = await closeVault();
    if (!answer.ok) {
      // The command has no reasons of its own, so this is always the title of an unexpected one.
      await showErrorDialog("Something went wrong", answer.reason);
      return;
    }

    // Both together, so the list from before the vault opened never shows.
    setOpenedVault(undefined);
    setVaults(undefined);
    await loadVaults();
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
    const question = await showYesNoDialog("Shuchu", "This folder isn't a vault. Use it as one?");
    if (!question.ok) {
      await showErrorDialog(cantOpenTitle, question.reason);
      return false;
    }

    const wantsToSetUp = question.value;
    if (!wantsToSetUp) return false;

    return setUp(path);
  }

  /** Sets the folder up as a vault, and says why when it can't be. It answers whether it was. */
  async function setUp(path: string) {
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
    if (wantsToRemove) await removeById(listedVault.id);
  }

  async function askAndRemove(vault: ListedVault) {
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

    return removeById(vault.id);
  }

  /** Removes the vault without asking, and answers whether it was removed. */
  async function removeById(id: string) {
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

  return {
    vaults,
    openedVault,
    openVault: (path?: string) => runLocked(() => openListedOrChosen(path)),
    createVault: () => runLocked(createInChosen),
    removeVault: (vault: ListedVault) => runLocked(() => askAndRemove(vault)),
    closeVault: () => runLocked(closeOpened),
  };
}
