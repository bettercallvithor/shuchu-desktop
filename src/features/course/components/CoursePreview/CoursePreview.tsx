import styles from "@/features/course/components/CoursePreview/CoursePreview.module.scss";
import type { Pigment } from "@/features/course/pigments";

type Props = {
  /** The course's name, as the user typed it. Without one, the preview says "Your course". */
  name: string;
  /** The course's pigment, which colors the circle. */
  pigment: Pigment;
};

/** Shows how a new course will look: its name inside its circle, which is still empty. */
function CoursePreview({ name, pigment }: Props) {
  return (
    <div className={styles.coursePreview} data-pigment={pigment}>
      <p className={styles.label}>Preview</p>
      <div className={styles.circle}>
        <svg viewBox="0 0 260 260" aria-hidden="true">
          <circle
            cx="130"
            cy="130"
            r="105.5"
            fill="none"
            stroke="var(--pigment)"
            strokeOpacity="0.5"
            strokeWidth="2"
            pathLength="100"
            strokeDasharray="1 4"
          />
          <circle cx="130" cy="24.5" r="9" fill="var(--pigment)" />
        </svg>
        <p className={styles.name}>{name.trim() || "Your course"}</p>
        <p className={styles.lessons}>0 lessons yet</p>
      </div>
      <p className={styles.text}>
        The brush is on the paper. Your first studied lesson draws the first stroke.
      </p>
    </div>
  );
}

export default CoursePreview;
