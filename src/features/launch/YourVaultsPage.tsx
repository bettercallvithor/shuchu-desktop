import { FolderInput, FolderPlus } from "lucide-react";
import BrandLogo from "@/features/launch/components/BrandLogo/BrandLogo";
import Footer from "@/features/launch/components/Footer/Footer";
import VaultList, { type ListedVault } from "@/features/launch/components/VaultList/VaultList";
import Button from "@/shared/components/Button/Button";
import styles from "@/features/launch/YourVaultsPage.module.scss";
import { useOpenVault } from "@/features/launch/useOpenVault";

type Props = {
  vaults: ListedVault[];
  tryOpenVault: (path?: string) => Promise<boolean>;
  onVaultOpened: () => void;
};

/**
 * Shows the vaults that Shuchu knows, at least one, and opens one of them or another folder. Calls
 * `onVaultOpened` after a vault is opened.
 */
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
