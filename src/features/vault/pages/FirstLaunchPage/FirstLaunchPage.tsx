import { FolderInput, FolderPlus, Info } from "lucide-react";
import emptySlot from "@/assets/vault/empty-slot.svg";
import seal from "@/assets/vault/seal.png";
import BrandLogo from "@/features/vault/components/BrandLogo/BrandLogo";
import Circle from "@/features/vault/components/Circle/Circle";
import Footer from "@/features/vault/components/Footer/Footer";
import Card from "@/shared/components/Card/Card";
import styles from "@/features/vault/pages/FirstLaunchPage/FirstLaunchPage.module.scss";

type Props = {
  /** Lets the user choose a folder and opens it as a vault. */
  openVault: () => void;
  /**
   * Lets the user choose a folder and opens it as a vault. When it isn't one, it is set up first,
   * without a question.
   */
  createVault: () => void;
};

/** Introduces Shuchu and the ways to start. */
function FirstLaunchPage({ openVault, createVault }: Props) {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div>
          <BrandLogo size="large" />
          <p className={styles.intro}>
            Choose a folder for your studies. Shuchu keeps your courses and lesson boards there as
            plain files. No account, no cloud, works offline.
          </p>
          <div className={styles.cards}>
            <Card
              variant="primary"
              icon={FolderPlus}
              title="Create a new vault"
              description="Choose an empty folder and Shuchu sets it up for you."
              onClick={createVault}
            />
            <Card
              variant="secondary"
              icon={FolderInput}
              title="Open an existing vault"
              description="Choose a folder you already use with Shuchu."
              onClick={() => openVault()}
            />
          </div>
          <div className={styles.note}>
            <Info size={20} strokeWidth={1.6} nonScalingStroke />
            <p>
              A vault is a normal folder: one subfolder per course, one file per lesson. Back it up,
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
            Each lesson you study gets a seal and a date. Over time your vault fills with proof of
            the work.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default FirstLaunchPage;
