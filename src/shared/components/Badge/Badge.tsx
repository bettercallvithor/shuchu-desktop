import styles from "@/shared/components/Badge/Badge.module.scss";

type Props = {
  /**
   * `outlined` only draws a line around the label, for the page itself, as with "BETA". `filled`
   * has its own background, so it can be read on a dark one, as with "LAST OPENED".
   */
  variant: "outlined" | "filled";
  /** The badge's text, shown as written. Keep it short, because it never wraps. */
  label: string;
};

/** A small rounded label, on one line. */
function Badge({ variant, label }: Props) {
  return <span className={`${styles.badge} ${styles[variant]}`}>{label}</span>;
}

export default Badge;
