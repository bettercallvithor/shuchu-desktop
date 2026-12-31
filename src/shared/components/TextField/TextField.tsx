import type { LucideIcon } from "lucide-react";
import styles from "@/shared/components/TextField/TextField.module.scss";

type Props = {
  /** Shown before the text. */
  icon: LucideIcon;
  /** The field's name for screen readers. It isn't shown. */
  ariaLabel: string;
  /** Tells the user what to type, while the field is empty. */
  placeholder: string;
  /** The text in the field. */
  value: string;
  /** Gets the whole new text each time the user changes it. */
  onChange: (value: string) => void;
};

/** A field for one line of text, with an icon. */
function TextField({ icon: Icon, ariaLabel, placeholder, value, onChange }: Props) {
  return (
    <label className={styles.textField}>
      <Icon size={16} strokeWidth={1.8} nonScalingStroke />
      <input
        type="text"
        aria-label={ariaLabel}
        placeholder={placeholder}
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export default TextField;
