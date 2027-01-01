import type { ReactNode } from "react";
import FirstLaunchPage from "@/features/vault/pages/FirstLaunchPage/FirstLaunchPage";
import YourVaultsPage from "@/features/vault/pages/YourVaultsPage/YourVaultsPage";
import VaultPage from "@/features/vault/pages/VaultPage/VaultPage";
import { useVaults } from "@/features/vault/hooks/useVaults";

type Props = {
  /** What an opened vault shows next to its sidebar. */
  vaultContent: ReactNode;
};

/**
 * Starts on "Your vaults", or on the first launch page when Shuchu knows no vault, and shows the
 * vault's page after one is opened. Going back from it follows the same rules as starting.
 */
function VaultRouter({ vaultContent }: Props) {
  const { vaults, openedVault, openVault, createVault, removeVault, closeVault } = useVaults();

  if (openedVault) {
    return (
      <VaultPage shownPath={openedVault.shownPath} onGoBack={closeVault}>
        {vaultContent}
      </VaultPage>
    );
  }

  if (!vaults) return null; // Until Rust answers with the list, at the start and after going back.
  
  if (vaults.length === 0) {
    return <FirstLaunchPage openVault={openVault} createVault={createVault} />;
  }
  
  return (
    <YourVaultsPage
      vaults={vaults}
      openVault={openVault}
      createVault={createVault}
      removeVault={removeVault}
    />
  );
}

export default VaultRouter;
