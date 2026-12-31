import VaultRouter from "@/features/vault/VaultRouter";
import TitleBar from "@/shared/components/TitleBar/TitleBar";

/** Starts the application, with the title bar over every page. */
function App() {
  return (
    <>
      <VaultRouter />
      <TitleBar />
    </>
  );
}

export default App;
