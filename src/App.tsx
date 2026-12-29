import { useState } from "react";
import FirstLaunchPage from "@/features/launch/FirstLaunchPage";
import YourVaultsPage from "@/features/launch/YourVaultsPage";
import VaultPage from "@/features/vault/VaultPage";
import { useVaults } from "@/features/vault/hooks/useVaults";

/**
 * Starts on "Your vaults", or on the first launch page when Shuchu knows no vault, and shows the
 * vault's page after one is opened.
 */
function App() {
  const { vaults, tryOpenVault, tryRemoveVault } = useVaults();
  const [vaultOpened, setVaultOpened] = useState(false);

  const showVault = () => setVaultOpened(true);

  if (vaultOpened) return <VaultPage />;
  if (!vaults) return null; // Only when the app starts, until Rust answers.
  if (vaults.length === 0) {
    return <FirstLaunchPage tryOpenVault={tryOpenVault} onVaultOpened={showVault} />;
  }
  return (
    <YourVaultsPage
      vaults={vaults}
      tryOpenVault={tryOpenVault}
      onVaultOpened={showVault}
      tryRemoveVault={tryRemoveVault}
    />
  );
}

export default App;
