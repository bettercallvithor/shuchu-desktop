import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import styles from "@/shared/components/TextButton/TextButton.module.scss";

type Props = {
  /** Shown before the text. */
  icon: LucideIcon;
  /** The button's text, which can be made of several elements. */
  children: ReactNode;
  /** The button's name for screen readers, when it differs from the text. Without it, it's the text. */
  ariaLabel?: string;
  /** Called when the user clicks the button. Without it, clicking does nothing. */
  onClick?: () => void;
};

/**
 * A button that looks like normal text with an icon, without a box around it. It's as wide as its
 * text, but never wider than its container.
 */
function TextButton({ icon: Icon, children, ariaLabel, onClick }: Props) {
  return (
    <button type="button" className={styles.textButton} aria-label={ariaLabel} onClick={onClick}>
      <Icon size={15} strokeWidth={1.6} nonScalingStroke />
      <span className={styles.text}>{children}</span>
    </button>
  );
}

export default TextButton;
