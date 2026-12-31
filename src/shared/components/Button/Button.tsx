import type { LucideIcon } from "lucide-react";
import styles from "@/shared/components/Button/Button.module.scss";

type Props = {
  /**
   * `medium` without it. `small` is lower, with smaller text and icon, and has them on the left
   * instead of the center. In both, the width comes from the button's container.
   */
  size?: "medium" | "small";
  /** Shown before the label. */
  icon: LucideIcon;
  /** The button's text, which is also its name for screen readers. */
  label: string;
  /** Called when the user clicks the button. Without it, clicking does nothing. */
  onClick?: () => void;
};

/** A button with an icon and a label. */
function Button({ size = "medium", icon: Icon, label, onClick }: Props) {
  const sizes = {
    medium: { className: "", iconSize: 18, iconLine: 1.6 },
    small: { className: styles.small, iconSize: 17, iconLine: 1.7 },
  };
  const { className, iconSize, iconLine } = sizes[size];

  return (
    <button type="button" className={`${styles.button} ${className}`} onClick={onClick}>
      <Icon size={iconSize} strokeWidth={iconLine} nonScalingStroke />
      {label}
    </button>
  );
}

export default Button;
