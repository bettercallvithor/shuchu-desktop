import logo from "@/assets/launch/logo.svg";
import styles from "@/features/launch/components/BrandLogo/BrandLogo.module.css";
import Badge from "@/shared/components/Badge/Badge";

type Props = {
  size: "large" | "medium";
};

/**
 * The logo with the BETA badge, and the tagline with the meaning of the name. The `size` only
 * matters in large windows.
 */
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
