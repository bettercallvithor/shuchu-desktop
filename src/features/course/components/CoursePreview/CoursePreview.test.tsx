import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import CoursePreview from "@/features/course/components/CoursePreview/CoursePreview";

test("shows the name inside a circle in the pigment, hidden from screen readers", () => {
  const { container } = render(<CoursePreview name="Math" pigment="matcha" />);

  expect(screen.getByText("Math")).toBeVisible();
  expect(container.firstChild).toHaveAttribute("data-pigment", "matcha");
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});

test.each(["", "   "])('says "Your course" when the name is "%s"', (name) => {
  render(<CoursePreview name={name} pigment="indigo" />);

  expect(screen.getByText("Your course")).toBeVisible();
});
