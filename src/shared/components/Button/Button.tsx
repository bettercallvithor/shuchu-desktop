import type { LucideIcon } from "lucide-react";
import styles from "@/shared/components/Button/Button.module.scss";

type Props = {
  /** Shown before the label. */
  icon: LucideIcon;
  /** The button's text, which is also its name for screen readers. */
  label: string;
  /** Called when the user clicks the button. Without it, clicking does nothing. */
  onClick?: () => void;
};

/** A button with an icon and a label. */
function Button({ icon: Icon, label, onClick }: Props) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      <Icon size={18} strokeWidth={1.6} nonScalingStroke />
      {label}
    </button>
  );
}

export default Button;
