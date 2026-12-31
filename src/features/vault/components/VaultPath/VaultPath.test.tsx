import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import VaultPath from "@/features/vault/components/VaultPath/VaultPath";

test("goes back when clicked, and has the whole path and the action as its name", async () => {
  const onGoBack = vi.fn();
  render(<VaultPath shownPath="~/Semester 2/Calculus" onGoBack={onGoBack} />);

  await userEvent.click(
    screen.getByRole("button", { name: "~/Semester 2/Calculus, go back to your vaults" }),
  );

  expect(onGoBack).toHaveBeenCalledOnce();
});

test.each([
  { shownPath: "~/Semester 2/Calculus", pieces: ["~/Semester 2", "/Calculus"] },
  { shownPath: "D:\\Semester 2\\Calculus", pieces: ["D:\\Semester 2", "\\Calculus"] },
  { shownPath: "~", pieces: ["~"] },
  { shownPath: "C:\\", pieces: ["C:\\"] },
])("shows $shownPath as $pieces", ({ shownPath, pieces }) => {
  render(<VaultPath shownPath={shownPath} onGoBack={() => {}} />);

  for (const piece of pieces) expect(screen.getByText(piece)).toBeVisible();
});
