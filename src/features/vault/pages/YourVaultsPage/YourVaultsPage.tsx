import { FolderInput, FolderPlus } from "lucide-react";
import BrandLogo from "@/features/vault/components/BrandLogo/BrandLogo";
import Footer from "@/features/vault/components/Footer/Footer";
import VaultList from "@/features/vault/components/VaultList/VaultList";
import type { ListedVault } from "@/features/vault/commands/listVaults";
import Button from "@/shared/components/Button/Button";
import styles from "@/features/vault/pages/YourVaultsPage/YourVaultsPage.module.scss";

type Props = {
  /** The vaults on the list. There is at least one, and the first is the last opened one. */
  vaults: ListedVault[];
  /** Opens the vault with this path, or a folder that the user chooses when there is no path. */
  openVault: (path?: string) => void;
  /**
   * Lets the user choose a folder and opens it as a vault. When it isn't one, it is set up first,
   * without a question.
   */
  createVault: () => void;
  /**
   * Asks the user whether to remove this vault from the list, and removes it after a yes. Answers
   * whether it was removed, or `undefined` when the call was ignored.
   */
  removeVault: (vault: ListedVault) => Promise<boolean | undefined>;
};

/**
 * Shows the vaults that Shuchu knows, opens one of them or another folder, creates new ones, and
 * removes them from the list.
 */
function YourVaultsPage({ vaults, openVault, createVault, removeVault }: Props) {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div>
          <BrandLogo size="medium" />
          <h2 className={styles.title}>Welcome back.</h2>
          <p className={styles.intro}>Pick a vault to pick up where you left off.</p>
        </div>

        <div>
          <VaultList vaults={vaults} onOpen={openVault} onRemove={removeVault} />
          <div className={styles.buttons}>
            <Button
              size="large"
              icon={FolderPlus}
              label="Create a new vault"
              onClick={createVault}
            />
            <Button
              size="large"
              icon={FolderInput}
              label="Open another folder…"
              onClick={() => openVault()}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default YourVaultsPage;
