import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import VaultPage from "@/features/vault/pages/VaultPage/VaultPage";

test('says "Coming soon"', () => {
  render(<VaultPage />);

  expect(screen.getByRole("main")).toHaveTextContent("Coming soon");
});
