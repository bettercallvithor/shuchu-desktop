import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import NoCoursesPage from "@/features/course/pages/NoCoursesPage/NoCoursesPage";

test("starts empty with Indigo, previews the name and the pigment, and keeps them after its buttons and Enter", async () => {
  render(<NoCoursesPage />);
  const name = screen.getByRole("textbox", { name: "Course name" });
  const matcha = screen.getByRole("radio", { name: "Matcha" });

  expect(screen.getByRole("heading", { level: 2, name: "Start with a course" })).toBeVisible();
  expect(
    screen.getByText(
      "Give it a name and a pigment. Each lesson you study will add ink to its circle.",
    ),
  ).toBeVisible();
  expect(name).toHaveValue("");
  expect(screen.getByRole("radio", { name: "Indigo" })).toBeChecked();

  await userEvent.click(matcha);
  await userEvent.type(name, "Math{Enter}");

  expect(screen.getByText("Math").closest("[data-pigment]")).toHaveAttribute(
    "data-pigment",
    "matcha",
  );

  await userEvent.click(screen.getByRole("button", { name: "Create course" }));
  await userEvent.click(screen.getByRole("button", { name: "Import course" }));

  expect(name).toHaveValue("Math");
  expect(matcha).toBeChecked();
});
