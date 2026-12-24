import { useState } from "react";
import FirstLaunchPage from "@/features/launch/FirstLaunchPage";
import VaultPage from "@/features/vault/VaultPage";
import { tryOpenVault } from "@/features/vault/tryOpenVault";

/** Shows the first launch page until a vault is opened, and then the vault's page. */
function App() {
  // Not saved, so Shuchu always starts on the first launch page.
  const [vaultOpened, setVaultOpened] = useState(false);

  if (vaultOpened) return <VaultPage />;
  return (
    <FirstLaunchPage tryOpenVault={tryOpenVault} onVaultOpened={() => setVaultOpened(true)} />
  );
}

export default App;
