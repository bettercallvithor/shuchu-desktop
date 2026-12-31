import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Sidebar from "@/features/vault/components/Sidebar/Sidebar";

test("shows the path, the features, that there are no courses, and Import course", () => {
  // Going back is tested in VaultPath.test.tsx and App.integration.test.tsx.
  render(<Sidebar shownPath="~/Studies" onGoBack={() => {}} />);

  expect(screen.getByRole("button", { name: /^~\/Studies/ })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Calendar" })).toBeVisible();
  expect(screen.getByText("SOON")).toBeVisible();
  expect(screen.getByRole("heading", { name: "Courses" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Create a course" })).toBeVisible();
  expect(screen.getByText("No courses yet")).toBeVisible();
  expect(screen.getByRole("button", { name: "Import course" })).toBeVisible();
});
