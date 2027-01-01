import { ArrowRight, type LucideIcon } from "lucide-react";
import clsx from "clsx";
import styles from "@/shared/components/Card/Card.module.scss";

type Props = {
  /**
   * `primary` is the light card, and `secondary` is the dark one, which stands out and is for the
   * main choice.
   */
  variant: "primary" | "secondary";
  /** Shown above the title, as a picture of what the card does. */
  icon: LucideIcon;
  /** The name of what clicking the card does, such as "Create a new vault". */
  title: string;
  /** Shown under the title. Tells the user more about what happens after clicking. */
  description: string;
  /** Called when the user clicks anywhere on the card. Without it, clicking does nothing. */
  onClick?: () => void;
};

/** A card with a title, a description and icons. */
function Card({ variant, icon: Icon, title, description, onClick }: Props) {
  return (
    <button type="button" className={clsx(styles.card, styles[variant])} onClick={onClick}>
      <Icon size={26} strokeWidth={1.6} nonScalingStroke />
      <ArrowRight className={styles.arrow} size={20} strokeWidth={1.6} nonScalingStroke />
      <span className={styles.title}>{title}</span>
      <span className={styles.description}>{description}</span>
    </button>
  );
}

export default Card;
