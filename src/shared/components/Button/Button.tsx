import type { LucideIcon } from "lucide-react";
import clsx from "clsx";
import styles from "@/shared/components/Button/Button.module.scss";

type Props = {
  /** `primary`, without it, is the light button, and `secondary` is the dark one. */
  variant?: "primary" | "secondary";
  /**
   * `default`, without it, or `large`, which is higher, with bigger text and icon and more space
   * at its sides. In both, the width comes from the button's container.
   */
  size?: "default" | "large";
  /** Where the icon and label are. Without it, they are in the center. */
  align?: "center" | "left";
  /** Shown before the label. Without it, there is only the label. */
  icon?: LucideIcon;
  /** The button's text, which is also its name for screen readers. */
  label: string;
  /** Called when the user clicks the button. Without it, clicking does nothing. */
  onClick?: () => void;
};

/** A button with a label and, optionally, an icon. */
function Button({
  variant = "primary",
  size = "default",
  align = "center",
  icon: Icon,
  label,
  onClick,
}: Props) {
  const sizes = {
    default: { iconSize: 17, iconLine: 1.7 },
    large: { iconSize: 18, iconLine: 1.6 },
  };
  const { iconSize, iconLine } = sizes[size];

  return (
    <button
      type="button"
      className={clsx(styles.button, styles[variant], styles[size], styles[align])}
      onClick={onClick}
    >
      {Icon && <Icon size={iconSize} strokeWidth={iconLine} nonScalingStroke />}
      {label}
    </button>
  );
}

export default Button;
