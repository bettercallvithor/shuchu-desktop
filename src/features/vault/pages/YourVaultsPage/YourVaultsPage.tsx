import { FolderInput, FolderPlus } from "lucide-react";
import BrandLogo from "@/features/vault/components/BrandLogo/BrandLogo";
import Footer from "@/features/vault/components/Footer/Footer";
import VaultList from "@/features/vault/components/VaultList/VaultList";
import type { ListedVault } from "@/features/vault/commands/listVaults";
import Button from "@/shared/components/Button/Button";
import styles from "@/features/vault/pages/YourVaultsPage/YourVaultsPage.module.scss";
import { useOpenVault } from "@/features/vault/hooks/useOpenVault";
import { useActionLock } from "@/shared/hooks/useActionLock";

type Props = {
  /** The vaults on the list. There is at least one, and the first is the last opened one. */
  vaults: ListedVault[];
  /**
   * Gets the path of the vault that the user opens from the list. It gets no path when they choose
   * to open another folder, and then the system's folder picker opens, so they can choose one.
   * Answers whether a vault was opened. It isn't when the user cancels the picker or says no to
   * setting the folder up, or when the folder can't be opened.
   */
  tryOpenVault: (path?: string) => Promise<boolean>;
  /** Called after `tryOpenVault` answers that a vault was opened. */
  onVaultOpened: () => void;
  /**
   * Gets the vault that the user wants to remove from the list. Answers whether it was removed. It
   * isn't when the user says no, or when it can't be removed.
   */
  tryRemoveVault: (vault: ListedVault) => Promise<boolean>;
};

/** Shows the vaults that Shuchu knows, opens one of them or another folder, and removes them. */
function YourVaultsPage({ vaults, tryOpenVault, onVaultOpened, tryRemoveVault }: Props) {
  const openVault = useOpenVault(tryOpenVault, onVaultOpened);
  const runLocked = useActionLock();

  const open = (path?: string) => runLocked(() => openVault(path));
  const remove = (vault: ListedVault) => runLocked(() => tryRemoveVault(vault));

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div>
          <BrandLogo size="medium" />
          <h2 className={styles.title}>Welcome back.</h2>
          <p className={styles.intro}>Pick a vault to pick up where you left off.</p>
        </div>

        <div>
          <VaultList vaults={vaults} onOpen={open} onRemove={remove} />
          <div className={styles.buttons}>
            <Button icon={FolderPlus} label="Create a new vault" />
            <Button icon={FolderInput} label="Open another folder…" onClick={() => open()} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default YourVaultsPage;
