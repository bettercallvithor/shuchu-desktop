import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import YourVaultsPage from "@/features/vault/pages/YourVaultsPage/YourVaultsPage";
import type { ListedVault } from "@/features/vault/commands/listVaults";

const studies: ListedVault = {
  id: "1",
  name: "Studies",
  path: "/home/ana/Studies",
  shownPath: "~/Studies",
  lastOpened: "2026-12-25T14:30:00Z",
};

/** Renders the page with one vault, and gives what takes the place of VaultRouter's functions. */
function renderPage() {
  mockIPC(() => "0.2.0");
  const openVault = vi.fn();
  const createVault = vi.fn();
  const removeVault = vi.fn(async () => false);
  render(
    <YourVaultsPage
      vaults={[studies]}
      openVault={openVault}
      createVault={createVault}
      removeVault={removeVault}
    />,
  );
  return { openVault, createVault, removeVault };
}

test("shows the logo, the page's text, the vaults, both buttons and the footer", () => {
  renderPage();

  expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Welcome back." })).toBeVisible();
  expect(screen.getByText("Pick a vault to pick up where you left off.")).toBeVisible();
  expect(screen.getByRole("heading", { name: /^YOUR VAULTS/ })).toBeVisible();
  expect(screen.getByRole("button", { name: "Create a new vault" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Open another folder…" })).toBeVisible();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
});

test("opens a vault by its path, and another folder without one", async () => {
  const { openVault } = renderPage();

  await userEvent.click(screen.getByRole("button", { name: "Open Studies" }));
  expect(openVault).toHaveBeenCalledExactlyOnceWith("/home/ana/Studies");

  await userEvent.click(screen.getByRole("button", { name: "Open another folder…" }));
  expect(openVault).toHaveBeenCalledTimes(2);
  expect(openVault.mock.lastCall).toEqual([]);
});

test("creates a vault, and removes the one whose X is clicked", async () => {
  const { createVault, removeVault } = renderPage();

  await userEvent.click(screen.getByRole("button", { name: "Create a new vault" }));
  expect(createVault).toHaveBeenCalledOnce();

  await userEvent.click(screen.getByRole("button", { name: "Remove Studies from the list" }));
  expect(removeVault).toHaveBeenCalledExactlyOnceWith(studies);
});
