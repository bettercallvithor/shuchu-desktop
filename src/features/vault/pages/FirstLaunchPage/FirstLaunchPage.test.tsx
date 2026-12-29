import type { InvokeArgs } from "@tauri-apps/api/core";
import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import FirstLaunchPage from "@/features/vault/pages/FirstLaunchPage/FirstLaunchPage";

/** Renders the page, with `tryOpenVault` in place of the function that VaultRouter passes. */
function renderPage(tryOpenVault = async () => false) {
  const onVaultOpened = vi.fn();
  render(<FirstLaunchPage tryOpenVault={tryOpenVault} onVaultOpened={onVaultOpened} />);
  const openCard = screen.getByRole("button", { name: /^Open an existing vault/ });
  return { openCard, onVaultOpened };
}

test("shows the logo, the page's text, both cards and the footer", () => {
  mockIPC(() => "0.2.0");
  const { openCard } = renderPage();

  expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "YOUR COURSES fill the circle" })).toBeVisible();
  expect(screen.getByRole("button", { name: /^Create a new vault/ })).toBeVisible();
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

test("ignores clicks while it waits, and reports the opened vault", async () => {
  mockIPC(() => "0.2.0");
  let answer!: (opened: boolean) => void;
  const tryOpenVault = vi.fn(() => new Promise<boolean>((resolve) => (answer = resolve)));
  const { openCard, onVaultOpened } = renderPage(tryOpenVault);

  await userEvent.dblClick(openCard);
  expect(tryOpenVault).toHaveBeenCalledOnce();

  answer(true);
  await vi.waitFor(() => expect(onVaultOpened).toHaveBeenCalledOnce());
});

test("keeps the card working when no vault is opened", async () => {
  mockIPC(() => "0.2.0");
  const tryOpenVault = vi.fn(async () => false);
  const { openCard, onVaultOpened } = renderPage(tryOpenVault);

  await userEvent.click(openCard);
  await userEvent.click(openCard);

  expect(tryOpenVault).toHaveBeenCalledTimes(2);
  expect(onVaultOpened).not.toHaveBeenCalled();
});

test("says that something went wrong when opening fails, and the next click works", async () => {
  const rust = vi.fn((_command: string, _args?: InvokeArgs) => "0.2.0");
  mockIPC(rust);
  const tryOpenVault = vi.fn(async () => true).mockRejectedValueOnce(new Error("Rust failed"));
  const { openCard, onVaultOpened } = renderPage(tryOpenVault);

  await userEvent.click(openCard);
  const shown = rust.mock.calls.filter(([command]) => command === "show_error_dialog");
  expect(shown).toHaveLength(1);
  expect(shown[0][1]).toMatchObject({
    title: "Something went wrong",
    text: "Shuchu couldn't do this. Try again.",
  });

  await userEvent.click(openCard);
  expect(tryOpenVault).toHaveBeenCalledTimes(2);
  expect(onVaultOpened).toHaveBeenCalledOnce();
});
