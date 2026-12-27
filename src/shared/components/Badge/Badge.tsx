import styles from "@/shared/components/Badge/Badge.module.scss";

type Props = {
  variant: "outlined" | "filled";
  label: string;
};

/** A small rounded label, on one line. */
function Badge({ variant, label }: Props) {
  return <span className={`${styles.badge} ${styles[variant]}`}>{label}</span>;
}

export default Badge;
