import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import CourseForm from "@/features/course/components/CourseForm/CourseForm";

test("gives the name the user types and the pigment they choose, and shows its button", async () => {
  const onNameChange = vi.fn();
  const onPigmentChange = vi.fn();
  render(
    <CourseForm
      name="Mat"
      onNameChange={onNameChange}
      pigment="indigo"
      onPigmentChange={onPigmentChange}
    />,
  );

  await userEvent.type(screen.getByRole("textbox", { name: "Course name" }), "h");
  await userEvent.click(screen.getByRole("radio", { name: "Matcha" }));

  expect(onNameChange).toHaveBeenCalledExactlyOnceWith("Math");
  expect(onPigmentChange).toHaveBeenCalledExactlyOnceWith("matcha");
  expect(screen.getByRole("button", { name: "Create course" })).toBeVisible();
});
