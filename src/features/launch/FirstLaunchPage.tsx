import { useEffect, useRef, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";
import emptySlot from "@/assets/launch/empty-slot.svg";
import iconCreate from "@/assets/launch/icon-create.svg";
import iconInfo from "@/assets/launch/icon-info.svg";
import iconOpen from "@/assets/launch/icon-open.svg";
import logo from "@/assets/launch/logo.svg";
import seal from "@/assets/launch/seal.png";
import Circle from "@/features/launch/components/Circle/Circle";
import VaultCard from "@/features/launch/components/VaultCard/VaultCard";
import styles from "@/features/launch/FirstLaunchPage.module.css";

type Props = {
  tryOpenVault: () => Promise<boolean>;
  onVaultOpened: () => void;
};

/** Introduces Shuchu and the ways to start, and calls `onVaultOpened` after a vault is opened. */
function FirstLaunchPage({ tryOpenVault, onVaultOpened }: Props) {
  // Empty until the version is known, so the centered text never shifts.
  const [footer, setFooter] = useState("");

  useEffect(() => {
    getVersion().then(
      (version) => setFooter(`Free and open source · v${version} beta`),
      () => setFooter("Free and open source"),
    );
  }, []);

  const opening = useRef(false);

  async function handleOpen() {
    // Not `disabled`, which would change the card's look and take its focus away.
    if (opening.current) return;
    opening.current = true;
    try {
      const vaultOpened = await tryOpenVault();
      if (vaultOpened) onVaultOpened();
    } catch (error) {
      console.error(error);
    } finally {
      opening.current = false;
    }
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div>
          <div className={styles.brand}>
            <h1 className={styles.logo}>
              <img src={logo} alt="Shuchu" />
            </h1>
            <span className={styles.badge}>BETA</span>
          </div>
          <p className={styles.tagline}>
            <span lang="ja">集中</span> · SHOO-CHOO · CONCENTRATION
          </p>
          <p className={styles.intro}>
            Choose a folder for your studies. Shuchu keeps your courses and <br />
            lesson boards there as plain files. No account, no cloud, works offline.
          </p>
          <div className={styles.cards}>
            <VaultCard
              variant="primary"
              icon={iconCreate}
              title="Create a new vault"
              description={
                <>
                  Choose an empty folder and <br className={styles.smallOnly} />
                  Shuchu <br className={styles.largeOnly} />
                  sets it up for you.
                </>
              }
            />
            <VaultCard
              variant="secondary"
              icon={iconOpen}
              title={
                <>
                  Open an existing <br className={styles.largeOnly} />
                  vault
                </>
              }
              description={
                <>
                  Choose a folder you already use <br />
                  with Shuchu.
                </>
              }
              onClick={handleOpen}
            />
          </div>
          <div className={styles.note}>
            <img src={iconInfo} alt="" />
            <p>
              A vault is a normal folder: one subfolder per course, one file per lesson. Back it up,{" "}
              <br />
              sync it or open it in any file manager.
            </p>
          </div>
        </div>

        <div className={styles.progress}>
          <div className={styles.circle}>
            <Circle />
            <h2>
              <span>YOUR COURSES</span> fill the circle
            </h2>
          </div>
          <div className={styles.seals}>
            <img src={seal} alt="" />
            <img src={seal} alt="" />
            <img src={emptySlot} alt="" />
          </div>
          <p className={styles.proof}>
            Each lesson you study gets a seal and a date. Over <br />
            time your vault fills with proof of the work.
          </p>
        </div>
      </main>
      <footer className={styles.footer}>{footer}</footer>
    </div>
  );
}

export default FirstLaunchPage;
