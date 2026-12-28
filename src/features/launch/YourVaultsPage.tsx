import { FolderInput, FolderPlus } from "lucide-react";
import BrandLogo from "@/features/launch/components/BrandLogo/BrandLogo";
import Footer from "@/features/launch/components/Footer/Footer";
import VaultList, { type ListedVault } from "@/features/launch/components/VaultList/VaultList";
import Button from "@/shared/components/Button/Button";
import styles from "@/features/launch/YourVaultsPage.module.scss";
import { useOpenVault } from "@/features/launch/hooks/useOpenVault";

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
};

/** Shows the vaults that Shuchu knows, and opens one of them or another folder. */
function YourVaultsPage({ vaults, tryOpenVault, onVaultOpened }: Props) {
  const openVault = useOpenVault(tryOpenVault, onVaultOpened);

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div>
          <BrandLogo size="medium" />
          <h2 className={styles.title}>Welcome back.</h2>
          <p className={styles.intro}>Pick a vault to pick up where you left off.</p>
        </div>

        <div>
          <VaultList vaults={vaults} onOpen={openVault} />
          <div className={styles.buttons}>
            <Button icon={FolderPlus} label="Create a new vault" />
            <Button icon={FolderInput} label="Open another folder…" onClick={() => openVault()} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default YourVaultsPage;
