import type { ReactNode } from "react";
import Sidebar from "@/features/vault/components/Sidebar/Sidebar";
import styles from "@/features/vault/pages/VaultPage/VaultPage.module.scss";

type Props = {
  /** The path of the opened vault as the user sees it, with `~` for the home folder. */
  shownPath: string;
  /** Called when the user clicks the path, to go back to "Your vaults". */
  onGoBack: () => void;
  /** Shown in the panel next to the sidebar. */
  children: ReactNode;
};

/** Shows the opened vault: the sidebar and, next to it, a panel with its children. */
function VaultPage({ shownPath, onGoBack, children }: Props) {
  return (
    <div className={styles.page}>
      <Sidebar shownPath={shownPath} onGoBack={onGoBack} />
      <main className={styles.panel}>{children}</main>
    </div>
  );
}

export default VaultPage;
