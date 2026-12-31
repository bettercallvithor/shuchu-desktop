import styles from "@/shared/components/Badge/Badge.module.scss";

type Props = {
  /**
   * `outlined` only draws a line around the label, for the page itself, as with "BETA". `filled`
   * has its own background, so it can be read on a dark one, as with "LAST OPENED".
   */
  variant: "outlined" | "filled";
  /**
   * `medium` without it. `small` only changes the `outlined` badge: the `filled` one has a single
   * size, and looks the same with either.
   */
  size?: "medium" | "small";
  /** The badge's text, shown as written. Keep it short, because it never wraps. */
  label: string;
};

/** A small rounded label, on one line. */
function Badge({ variant, size = "medium", label }: Props) {
  const sizeClasses = { medium: "", small: styles.small };

  return <span className={`${styles.badge} ${styles[variant]} ${sizeClasses[size]}`}>{label}</span>;
}

export default Badge;
