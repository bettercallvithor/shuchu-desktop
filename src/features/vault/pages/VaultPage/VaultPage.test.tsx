import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import VaultPage from "@/features/vault/pages/VaultPage/VaultPage";

test('shows the path of the vault and "Coming soon"', () => {
  // Going back is tested in VaultPath.test.tsx and App.integration.test.tsx.
  render(<VaultPage shownPath="~/Studies" onGoBack={() => {}} />);

  expect(screen.getByRole("button", { name: /^~\/Studies/ })).toBeVisible();
  expect(screen.getByRole("main")).toHaveTextContent("Coming soon");
});
