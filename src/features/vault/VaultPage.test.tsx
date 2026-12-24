import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import VaultPage from "@/features/vault/VaultPage";

test('says "Coming soon"', () => {
  render(<VaultPage />);

  expect(screen.getByRole("main")).toHaveTextContent("Coming soon");
});
