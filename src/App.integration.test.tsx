import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import App from "@/App";

test("shows the vault page only after Rust opens a vault", async () => {
  const rustOpensVault = vi.fn(() => true).mockReturnValueOnce(false);
  mockIPC((command) => (command === "try_open_vault" ? rustOpensVault() : "0.1.0"));
  render(<App />);
  const card = screen.getByRole("button", { name: /^Open an existing vault/ });

  await userEvent.click(card);
  expect(card).toBeInTheDocument();

  await userEvent.click(card);
  expect(await screen.findByText("Coming soon")).toBeVisible();
  expect(card).not.toBeInTheDocument();
});
