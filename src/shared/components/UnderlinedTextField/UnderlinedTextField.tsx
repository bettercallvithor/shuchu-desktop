import styles from "@/shared/components/UnderlinedTextField/UnderlinedTextField.module.scss";

type Props = {
  /** Shown above the text, and the field's name for screen readers. */
  label: string;
  /** Tells the user what to type, while the field is empty. */
  placeholder: string;
  /** The text in the field. */
  value: string;
  /** Gets the whole new text each time the user changes it. */
  onChange: (value: string) => void;
};

/** A field for one line of text, with a label above it and a line under it. */
function UnderlinedTextField({ label, placeholder, value, onChange }: Props) {
  return (
    <label className={styles.underlinedTextField}>
      <span>{label}</span>
      <input
        type="text"
        placeholder={placeholder}
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export default UnderlinedTextField;
