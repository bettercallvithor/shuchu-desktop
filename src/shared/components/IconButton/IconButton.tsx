import type { LucideIcon } from "lucide-react";
import styles from "@/shared/components/IconButton/IconButton.module.scss";

type Props = {
  /** The only thing the button shows. */
  icon: LucideIcon;
  /** The button's name for screen readers. It isn't shown. */
  ariaLabel: string;
  /** The width and height of the icon, in px. The button itself always has the same size. */
  iconSize: number;
  /** The line thickness of the icon, in px. */
  iconLine: number;
  /** Called when the user clicks the button. Without it, clicking does nothing. */
  onClick?: () => void;
};

/** A button that only shows an icon, in the color of its container. */
function IconButton({ icon: Icon, ariaLabel, iconSize, iconLine, onClick }: Props) {
  return (
    <button type="button" className={styles.iconButton} aria-label={ariaLabel} onClick={onClick}>
      <Icon size={iconSize} strokeWidth={iconLine} nonScalingStroke />
    </button>
  );
}

export default IconButton;
