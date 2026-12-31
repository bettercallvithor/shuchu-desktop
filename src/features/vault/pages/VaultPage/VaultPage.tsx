import Sidebar from "@/features/vault/components/Sidebar/Sidebar";
import styles from "@/features/vault/pages/VaultPage/VaultPage.module.scss";

type Props = {
  /** The path of the opened vault as the user sees it, with `~` for the home folder. */
  shownPath: string;
  /** Called when the user clicks the path, to go back to "Your vaults". */
  onGoBack: () => void;
};

/** Shows the opened vault: the sidebar and, next to it, "Coming soon". */
function VaultPage({ shownPath, onGoBack }: Props) {
  return (
    <div className={styles.page}>
      <Sidebar shownPath={shownPath} onGoBack={onGoBack} />
      <main className={styles.panel}>Coming soon</main>
    </div>
  );
}

export default VaultPage;
