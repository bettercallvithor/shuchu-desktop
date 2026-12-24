import type { ReactNode } from "react";
import styles from "@/features/launch/components/VaultCard/VaultCard.module.css";

type Props = {
  variant: "primary" | "secondary";
  icon: string;
  title: ReactNode;
  description: ReactNode;
  onClick?: () => void;
};

/** A button for one way to start. Without `onClick`, clicking it does nothing. */
function VaultCard({ variant, icon, title, description, onClick }: Props) {
  return (
    <button type="button" className={`${styles.card} ${styles[variant]}`} onClick={onClick}>
      <img src={icon} alt="" />
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
      <span className={styles.title}>{title}</span>
      <span className={styles.description}>{description}</span>
    </button>
  );
}

export default VaultCard;
