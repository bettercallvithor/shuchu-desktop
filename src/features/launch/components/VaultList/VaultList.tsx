import { useState } from "react";
import Fuse from "fuse.js";
import { ArrowRight, Search, X } from "lucide-react";
import styles from "@/features/launch/components/VaultList/VaultList.module.scss";
import { formatLastOpened } from "@/features/launch/formatLastOpened";
import Badge from "@/shared/components/Badge/Badge";
import TextField from "@/shared/components/TextField/TextField";

/** A vault that Shuchu knows, as Rust sends it. */
export type ListedVault = {
  id: string;
  name: string;
  /** The full path, which opens the vault. */
  path: string;
  /** The path as the user sees and searches it, with `~` for the home folder. */
  shownPath: string;
  /** RFC 3339 text, in UTC. */
  lastOpened: string;
};

type Props = {
  /** The vaults to show and search. There is at least one, and the first is the last opened one. */
  vaults: ListedVault[];
  /** Gets the path of the vault that the user opens. */
  onOpen: (path: string) => void;
  /**
   * Gets the vault whose X the user clicks. Answers whether it was removed, or `undefined` when the
   * click was ignored.
   */
  onRemove: (vault: ListedVault) => Promise<boolean | undefined>;
};

/**
 * The vaults that Shuchu knows. The last opened one always shows. During a search, the list looks
 * as if the others that match were the only ones.
 */
function VaultList({ vaults, onOpen, onRemove }: Props) {
  const [search, setSearch] = useState("");

  const now = new Date();
  const [lastOpened, ...otherVaults] = vaults;
  const matchingVaults = search ? findVaults(otherVaults, search) : otherVaults;

  async function removeVault(vault: ListedVault) {
    const wasRemoved = await onRemove(vault);
    if (wasRemoved) setSearch("");
  }

  const renderRemoveButton = (vault: ListedVault) => (
    <button
      type="button"
      className={styles.removeButton}
      aria-label={`Remove ${vault.name} from the list`}
      onClick={() => removeVault(vault)}
    >
      <X size={14} strokeWidth={1.6} nonScalingStroke />
    </button>
  );

  return (
    <div className={styles.vaultList}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          YOUR VAULTS <span>· {vaults.length}</span>
        </h2>
        <TextField
          icon={Search}
          label="Search your vaults"
          placeholder="Search by name or folder"
          value={search}
          onChange={setSearch}
        />
      </div>

      <div className={styles.lastOpened}>
        <div className={styles.info}>
          <div className={styles.nameAndBadge}>
            <span className={styles.name}>{lastOpened.name}</span>
            <Badge variant="filled" label="LAST OPENED" />
          </div>
          <div className={styles.pathAndDate}>
            <span className={styles.path}>{lastOpened.shownPath}</span>
            <span className={styles.date}> · {formatLastOpened(lastOpened.lastOpened, now)}</span>
          </div>
        </div>
        <button
          type="button"
          className={styles.open}
          aria-label={`Open ${lastOpened.name}`}
          onClick={() => onOpen(lastOpened.path)}
        >
          Open
          <ArrowRight size={14} strokeWidth={1.6} nonScalingStroke />
        </button>
        {renderRemoveButton(lastOpened)}
      </div>

      {matchingVaults.length > 0 && (
        // The role is for macOS, where a list without bullets isn't read as one.
        <ul role="list" className={styles.otherVaults}>
          {matchingVaults.map((vault) => (
            <li key={vault.id}>
              <button type="button" className={styles.row} onClick={() => onOpen(vault.path)}>
                <span className={styles.name}>{vault.name}</span>
                <span className={styles.path}>{vault.shownPath}</span>
                <span className={styles.date}>{formatLastOpened(vault.lastOpened, now)}</span>
              </button>
              {renderRemoveButton(vault)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Gives the vaults with the text in their name or shown path, ignoring case and accents. */
function findVaults(vaults: ListedVault[], text: string) {
  const fuse = new Fuse(vaults, {
    keys: ["name", "shownPath"],
    ignoreDiacritics: true,
    shouldSort: false,
    useExtendedSearch: true,
  });
  
  // In the extended search, `'"text"` finds exactly that text. The normal one also finds typos,
  // and reads a long text in pieces of 32 characters that match on their own. A `|` means "or"
  // even inside the quotes, and `\|` is a normal one.
  const escapedText = text.replace(/\|/g, "\\|");
  return fuse.search(`'"${escapedText}"`).map((result) => result.item);
}

export default VaultList;
