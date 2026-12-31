import type { LucideIcon } from "lucide-react";
import clsx from "clsx";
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
    medium: { iconSize: 18, iconLine: 1.6 },
    small: { iconSize: 17, iconLine: 1.7 },
  };
  const { iconSize, iconLine } = sizes[size];

  return (
    <button
      type="button"
      className={clsx(styles.button, size === "small" && styles.small)}
      onClick={onClick}
    >
      <Icon size={iconSize} strokeWidth={iconLine} nonScalingStroke />
      {label}
    </button>
  );
}

export default Button;
