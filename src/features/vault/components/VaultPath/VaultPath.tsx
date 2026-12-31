import { Folder } from "lucide-react";
import styles from "@/features/vault/components/VaultPath/VaultPath.module.scss";
import TextButton from "@/shared/components/TextButton/TextButton";

type Props = {
  /** The path of the opened vault as the user sees it, with `~` for the home folder. */
  shownPath: string;
  /** Called when the user clicks the path, to go back to "Your vaults". */
  onGoBack: () => void;
};

/**
 * The path of the opened vault, which goes back to "Your vaults". A path that doesn't fit is cut
 * just before the vault's name, so the name always shows.
 */
function VaultPath({ shownPath, onGoBack }: Props) {
  const { beforeName, name } = splitPath(shownPath);

  return (
    <TextButton icon={Folder} ariaLabel={`${shownPath}, go back to your vaults`} onClick={onGoBack}>
      <span className={styles.vaultPath}>
        <span className={styles.beforeName}>{beforeName}</span>
        <span className={styles.name}>{name}</span>
      </span>
    </TextButton>
  );
}

/**
 * Splits a path before its last `/` or `\`, which stays with the vault's name. A path such as `~`,
 * `/` or `C:\` is only a name.
 */
function splitPath(path: string) {
  const lastSeparator = path.search(/[/\\][^/\\]+$/);
  const nameStart = Math.max(lastSeparator, 0); // It's -1 when the path is only a name.
  return { beforeName: path.slice(0, nameStart), name: path.slice(nameStart) };
}

export default VaultPath;
