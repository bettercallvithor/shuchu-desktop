import { ArrowRight, type LucideIcon } from "lucide-react";
import styles from "@/features/launch/components/VaultCard/VaultCard.module.css";

type Props = {
  variant: "primary" | "secondary";
  icon: LucideIcon;
  title: string;
  description: string;
  onClick?: () => void;
};

/** A button for one way to start. Without `onClick`, clicking it does nothing. */
function VaultCard({ variant, icon: Icon, title, description, onClick }: Props) {
  return (
    <button type="button" className={`${styles.card} ${styles[variant]}`} onClick={onClick}>
      <Icon size={26} strokeWidth={1.6} nonScalingStroke />
      <ArrowRight className={styles.arrow} size={20} strokeWidth={1.6} nonScalingStroke />
      <span className={styles.title}>{title}</span>
      <span className={styles.description}>{description}</span>
    </button>
  );
}

export default VaultCard;
