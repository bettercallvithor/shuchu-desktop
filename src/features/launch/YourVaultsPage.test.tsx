import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import YourVaultsPage from "@/features/launch/YourVaultsPage";
import type { ListedVault } from "@/features/launch/components/VaultList/VaultList";

/** Renders the page with one vault, and gives what takes the place of App's `tryOpenVault`. */
function renderPage() {
  mockIPC(() => "0.2.0");
  const studies: ListedVault = {
    id: "1",
    name: "Studies",
    path: "/home/ana/Studies",
    shownPath: "~/Studies",
    lastOpened: "2026-12-25T14:30:00Z",
  };
  const tryOpenVault = vi.fn(async () => false);
  render(<YourVaultsPage vaults={[studies]} tryOpenVault={tryOpenVault} onVaultOpened={vi.fn()} />);
  return tryOpenVault;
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
  const tryOpenVault = renderPage();

  await userEvent.click(screen.getByRole("button", { name: "Open Studies" }));

  expect(tryOpenVault).toHaveBeenCalledExactlyOnceWith("/home/ana/Studies");
});

test("opens another folder without a path", async () => {
  const tryOpenVault = renderPage();

  await userEvent.click(screen.getByRole("button", { name: "Open another folder…" }));

  expect(tryOpenVault).toHaveBeenCalledExactlyOnceWith(undefined);
});
