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
  const tryOpenVault = vi.fn(async () => false);
  const tryRemoveVault = vi.fn(async () => false);
  render(
    <YourVaultsPage
      vaults={[studies]}
      tryOpenVault={tryOpenVault}
      onVaultOpened={vi.fn()}
      tryRemoveVault={tryRemoveVault}
    />,
  );
  return { tryOpenVault, tryRemoveVault };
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

test("opens a vault by its path", async () => {
  const { tryOpenVault } = renderPage();

  await userEvent.click(screen.getByRole("button", { name: "Open Studies" }));

  expect(tryOpenVault).toHaveBeenCalledExactlyOnceWith("/home/ana/Studies");
});

test("opens another folder without a path", async () => {
  const { tryOpenVault } = renderPage();

  await userEvent.click(screen.getByRole("button", { name: "Open another folder…" }));

  expect(tryOpenVault).toHaveBeenCalledExactlyOnceWith(undefined);
});

test("removes no vault while one opens, and opens none while one is removed", async () => {
  const { tryOpenVault, tryRemoveVault } = renderPage();
  const openButton = screen.getByRole("button", { name: "Open Studies" });
  const openFolderButton = screen.getByRole("button", { name: "Open another folder…" });
  const removeButton = screen.getByRole("button", { name: "Remove Studies from the list" });
  let failToOpen = () => {};
  tryOpenVault.mockReturnValueOnce(
    new Promise((resolve) => {
      failToOpen = () => resolve(false);
    }),
  );
  tryRemoveVault.mockReturnValueOnce(new Promise(() => {})); // Never ends.

  await userEvent.click(openFolderButton);
  await userEvent.click(removeButton);
  expect(tryRemoveVault).not.toHaveBeenCalled();

  failToOpen();
  await userEvent.click(removeButton);
  expect(tryRemoveVault).toHaveBeenCalledExactlyOnceWith(studies);

  await userEvent.click(openButton);
  await userEvent.click(openFolderButton);
  expect(tryOpenVault).toHaveBeenCalledOnce();
});
