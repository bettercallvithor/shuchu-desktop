import { useId } from "react";
import styles from "@/features/course/components/PigmentPicker/PigmentPicker.module.scss";
import { pigmentNames, pigments, type Pigment } from "@/features/course/pigments";

type Props = {
  /** The selected pigment. */
  value: Pigment;
  /** Gets the pigment that the user chooses. */
  onChange: (value: Pigment) => void;
};

/** Lets the user choose a course's pigment, and shows the name of the selected one. */
function PigmentPicker({ value, onChange }: Props) {
  const name = useId();

  return (
    <fieldset className={styles.pigmentPicker}>
      <legend>Pigment</legend>
      <div>
        {pigments.map((pigment) => (
          <input
            key={pigment}
            type="radio"
            name={name}
            aria-label={pigmentNames[pigment]}
            data-pigment={pigment}
            checked={pigment === value}
            onChange={() => onChange(pigment)}
          />
        ))}
      </div>
      {/* Screen readers already get the name from the selected input. */}
      <p aria-hidden="true">{pigmentNames[value]}</p>
    </fieldset>
  );
}

export default PigmentPicker;
