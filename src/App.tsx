import { useEffect, useState } from "react";
import { error as logError } from "@tauri-apps/plugin-log";
import FirstLaunchPage from "@/features/launch/FirstLaunchPage";
import YourVaultsPage from "@/features/launch/YourVaultsPage";
import VaultPage from "@/features/vault/VaultPage";
import { listVaults, type ListedVault } from "@/features/vault/listVaults";
import { tryOpenVault } from "@/features/vault/tryOpenVault";

/**
 * Starts on "Your vaults", or on the first launch page when Shuchu knows no vault, and shows the
 * vault's page after one is opened.
 */
function App() {
  // Without a value until Rust answers, so the wrong start page never flashes.
  const [vaults, setVaults] = useState<ListedVault[]>();
  const [vaultOpened, setVaultOpened] = useState(false);

  async function loadVaults() {
    try {
      setVaults(await listVaults());
    } catch (error) {
      logError(`Can't list the vaults: ${error}`);
      setVaults([]);
    }
  }

  async function openOrReload(path?: string) {
    const opened = await tryOpenVault(path);
    // The user may have removed the vault from the list.
    if (!opened) await loadVaults();
    return opened;
  }

  useEffect(() => {
    loadVaults();
  }, []);

  const showVault = () => setVaultOpened(true);

  if (vaultOpened) return <VaultPage />;
  if (!vaults) return null; // Only when the app starts, until Rust answers.
  if (vaults.length === 0) {
    return <FirstLaunchPage tryOpenVault={openOrReload} onVaultOpened={showVault} />;
  }
  return <YourVaultsPage vaults={vaults} tryOpenVault={openOrReload} onVaultOpened={showVault} />;
}

export default App;
