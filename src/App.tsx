import VaultRouter from "@/features/vault/VaultRouter";
import TitleBar from "@/shared/components/TitleBar/TitleBar";

/**
 * Starts the application, with the title bar over every page. This way, no page has to add its own,
 * and the user can always close the window, even before the first page shows.
 */
function App() {
  return (
    <>
      <VaultRouter />
      <TitleBar />
    </>
  );
}

export default App;
