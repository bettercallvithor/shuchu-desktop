import { Download } from "lucide-react";
import { useState } from "react";
import CourseForm from "@/features/course/components/CourseForm/CourseForm";
import CoursePreview from "@/features/course/components/CoursePreview/CoursePreview";
import styles from "@/features/course/pages/NoCoursesPage/NoCoursesPage.module.scss";
import type { Pigment } from "@/features/course/pigments";
import Button from "@/shared/components/Button/Button";

/** Invites the user to start their first course, by creating it or importing one. */
function NoCoursesPage() {
  const [name, setName] = useState("");
  const [pigment, setPigment] = useState<Pigment>("indigo");

  return (
    <div className={styles.page}>
      <div className={styles.start}>
        <div className={styles.intro}>
          <h2>Start with a course</h2>
          <p>Give it a name and a pigment. Each lesson you study will add ink to its circle.</p>
        </div>
        <CourseForm
          name={name}
          onNameChange={setName}
          pigment={pigment}
          onPigmentChange={setPigment}
        />
        <div className={styles.or}>OR</div>
        <Button size="large" icon={Download} label="Import course" />
      </div>
      <div className={styles.preview}>
        <CoursePreview name={name} pigment={pigment} />
      </div>
    </div>
  );
}

export default NoCoursesPage;
