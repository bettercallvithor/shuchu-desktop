import clsx from "clsx";
import logoSmall from "@/assets/vault/logo-small.svg";
import logo from "@/assets/vault/logo.svg";
import styles from "@/features/vault/components/BrandLogo/BrandLogo.module.scss";
import Badge from "@/shared/components/Badge/Badge";

type Props = {
  /**
   * `large` and `medium` say how big the logo is in large windows. In small ones, they have the
   * same size. `small` has the same size in both, and no tagline.
   */
  size: "large" | "medium" | "small";
};

/** The logo with the BETA badge and, except when small, the tagline with the meaning of the name. */
function BrandLogo({ size }: Props) {
  const images = { large: logo, medium: logo, small: logoSmall };
  const badgeSizes = { large: "medium", medium: "medium", small: "small" } as const;

  return (
    <>
      <div className={clsx(styles.brand, styles[size])}>
        <h1 className={styles.logo}>
          <img src={images[size]} alt="Shuchu" />
        </h1>
        <div className={styles.badge}>
          <Badge variant="outlined" size={badgeSizes[size]} label="BETA" />
        </div>
      </div>
      {size !== "small" && (
        <p className={styles.tagline}>
          <span lang="ja">集中</span> · SHOO-CHOO · CONCENTRATION
        </p>
      )}
    </>
  );
}

export default BrandLogo;
