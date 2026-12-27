import type { InvokeArgs } from "@tauri-apps/api/core";
import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import App from "@/App";
import type { ListedVault } from "@/features/vault/listVaults";

const studies: ListedVault = {
  id: "3f2b8c1e-9d47-4a6b-8e15-7c0d2f9a4b63",
  name: "Studies",
  path: "/home/ana/Studies",
  shownPath: "~/Studies",
  lastOpened: "2026-12-25T14:30:00Z",
};

/** Answers in place of Rust, with these functions for the vaults. */
function fakeRust(listVaults: () => ListedVault[], tryOpenVault: (args?: InvokeArgs) => boolean) {
  mockIPC((command, args) => {
    if (command === "list_vaults") return listVaults();
    if (command === "try_open_vault") return tryOpenVault(args);
    return "0.1.0";
  });
}

test("shows the vault page only after Rust opens a vault", async () => {
  const rustOpensVault = vi.fn(() => true).mockReturnValueOnce(false);
  fakeRust(() => [], rustOpensVault);
  render(<App />);
  const card = await screen.findByRole("button", { name: /^Open an existing vault/ });

  await userEvent.click(card);
  expect(card).toBeInTheDocument();

  await userEvent.click(card);
  expect(await screen.findByText("Coming soon")).toBeVisible();
  expect(card).not.toBeInTheDocument();
});

test("opens a vault from the list", async () => {
  const rustOpensVault = vi.fn((_args?: InvokeArgs) => true);
  fakeRust(() => [studies], rustOpensVault);
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: "Open Studies" }));

  expect(await screen.findByText("Coming soon")).toBeVisible();
  expect(rustOpensVault).toHaveBeenCalledExactlyOnceWith({ path: "/home/ana/Studies" });
});

test("shows the first launch page after the last vault is removed from the list", async () => {
  const rustListsVaults = vi.fn((): ListedVault[] => []).mockReturnValueOnce([studies]);
  fakeRust(rustListsVaults, () => false);
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: "Open Studies" }));

  expect(await screen.findByRole("button", { name: /^Open an existing vault/ })).toBeVisible();
});
