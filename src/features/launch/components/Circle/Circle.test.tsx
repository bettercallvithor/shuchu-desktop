import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import Circle from "@/features/launch/components/Circle/Circle";
import styles from "@/features/launch/components/Circle/Circle.module.scss";

test("has the dotted circle and the ink, hidden from screen readers", () => {
  const { container } = render(<Circle />);
  const artwork = container.querySelector("svg");

  expect(artwork).toHaveAttribute("aria-hidden", "true");
  expect(artwork?.querySelector(`.${styles.dots}`)).toBeInTheDocument();
  expect(artwork?.querySelector(`.${styles.ink} path`)).toBeInTheDocument();
});
