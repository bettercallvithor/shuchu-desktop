import type { LucideIcon } from "lucide-react";
import styles from "@/shared/components/Button/Button.module.scss";

type Props = {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
};

/** A button with an icon and a label. Without `onClick`, clicking it does nothing. */
function Button({ icon: Icon, label, onClick }: Props) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      <Icon size={18} strokeWidth={1.6} nonScalingStroke />
      {label}
    </button>
  );
}

export default Button;
