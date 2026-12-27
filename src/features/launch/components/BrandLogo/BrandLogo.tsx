import logo from "@/assets/launch/logo.svg";
import styles from "@/features/launch/components/BrandLogo/BrandLogo.module.scss";
import Badge from "@/shared/components/Badge/Badge";

type Props = {
  /** How big the logo is in large windows. In small ones, it always has the same size. */
  size: "large" | "medium";
};

/** The logo with the BETA badge, and the tagline with the meaning of the name. */
function BrandLogo({ size }: Props) {
  return (
    <>
      <div className={`${styles.brand} ${styles[size]}`}>
        <h1 className={styles.logo}>
          <img src={logo} alt="Shuchu" />
        </h1>
        <div className={styles.badge}>
          <Badge variant="outlined" label="BETA" />
        </div>
      </div>
      <p className={styles.tagline}>
        <span lang="ja">集中</span> · SHOO-CHOO · CONCENTRATION
      </p>
    </>
  );
}

export default BrandLogo;
