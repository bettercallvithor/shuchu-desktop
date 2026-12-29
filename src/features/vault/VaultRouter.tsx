import FirstLaunchPage from "@/features/vault/pages/FirstLaunchPage/FirstLaunchPage";
import YourVaultsPage from "@/features/vault/pages/YourVaultsPage/YourVaultsPage";
import VaultPage from "@/features/vault/pages/VaultPage/VaultPage";
import { useVaults } from "@/features/vault/hooks/useVaults";

/**
 * Starts on "Your vaults", or on the first launch page when Shuchu knows no vault, and shows the
 * vault's page after one is opened.
 */
function VaultRouter() {
  const { vaults, vaultOpened, openVault, createVault, removeVault } = useVaults();

  if (vaultOpened) return <VaultPage />;
  if (!vaults) return null; // Only when the app starts, until Rust answers.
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
