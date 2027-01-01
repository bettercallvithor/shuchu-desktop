import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import VaultPage from "@/features/vault/pages/VaultPage/VaultPage";

test("shows the path of the vault and its children", () => {
  // Going back is tested in VaultPath.test.tsx and App.integration.test.tsx.
  render(
    <VaultPage shownPath="~/Studies" onGoBack={() => {}}>
      Some content
    </VaultPage>,
  );

  expect(screen.getByRole("button", { name: /^~\/Studies/ })).toBeVisible();
  expect(screen.getByRole("main")).toHaveTextContent("Some content");
});
