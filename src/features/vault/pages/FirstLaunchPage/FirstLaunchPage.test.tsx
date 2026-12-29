import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import FirstLaunchPage from "@/features/vault/pages/FirstLaunchPage/FirstLaunchPage";

/** Renders the page, and gives what takes the place of VaultRouter's functions. */
function renderPage() {
  mockIPC(() => "0.2.0");
  const openVault = vi.fn();
  const createVault = vi.fn();
  render(<FirstLaunchPage openVault={openVault} createVault={createVault} />);
  const createCard = screen.getByRole("button", { name: /^Create a new vault/ });
  const openCard = screen.getByRole("button", { name: /^Open an existing vault/ });
  return { createCard, openCard, openVault, createVault };
}

test("shows the logo, the page's text, both cards and the footer", () => {
  const { createCard, openCard } = renderPage();

  expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "YOUR COURSES fill the circle" })).toBeVisible();
  expect(createCard).toBeVisible();
  expect(openCard).toBeVisible();

  const main = screen.getByRole("main");
  for (const text of [
    "Choose a folder for your studies. Shuchu keeps your courses and lesson boards there as plain files. No account, no cloud, works offline.",
    "Choose an empty folder and Shuchu sets it up for you.",
    "Choose a folder you already use with Shuchu.",
    "A vault is a normal folder: one subfolder per course, one file per lesson. Back it up, sync it or open it in any file manager.",
    "Each lesson you study gets a seal and a date. Over time your vault fills with proof of the work.",
  ]) {
    expect(main).toHaveTextContent(text);
  }
});

test("creates a vault with one card, and opens one without a path with the other", async () => {
  const { createCard, openCard, openVault, createVault } = renderPage();

  await userEvent.click(createCard);
  expect(createVault).toHaveBeenCalledOnce();
  expect(openVault).not.toHaveBeenCalled();

  await userEvent.click(openCard);
  expect(openVault).toHaveBeenCalledExactlyOnceWith();
});
