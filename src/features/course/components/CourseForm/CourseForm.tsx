import styles from "@/features/course/components/CourseForm/CourseForm.module.scss";
import PigmentPicker from "@/features/course/components/PigmentPicker/PigmentPicker";
import type { Pigment } from "@/features/course/pigments";
import Button from "@/shared/components/Button/Button";
import UnderlinedTextField from "@/shared/components/UnderlinedTextField/UnderlinedTextField";

type Props = {
  /** The course's name, as the user typed it. */
  name: string;
  /** Gets the whole new name each time the user changes it. */
  onNameChange: (name: string) => void;
  /** The course's pigment. */
  pigment: Pigment;
  /** Gets the pigment that the user chooses. */
  onPigmentChange: (pigment: Pigment) => void;
};

/** The card where the user gives a new course its name and its pigment. */
function CourseForm({ name, onNameChange, pigment, onPigmentChange }: Props) {
  // Not a `<form>` yet, because nothing creates the course: Enter in the name would only reload the
  // app. Issue 4 replaces this container with a `<form>`.
  return (
    <div className={styles.courseForm}>
      <UnderlinedTextField
        label="Course name"
        placeholder="e.g. Software Architecture"
        value={name}
        onChange={onNameChange}
      />
      <PigmentPicker value={pigment} onChange={onPigmentChange} />
      <Button variant="secondary" size="large" label="Create course" />
    </div>
  );
}

export default CourseForm;
