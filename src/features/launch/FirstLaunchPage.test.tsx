import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import FirstLaunchPage from "@/features/launch/FirstLaunchPage";

/** Renders the page, with `tryOpenVault` in place of the function that App passes. */
function renderPage(tryOpenVault = async () => false) {
  const onVaultOpened = vi.fn();
  render(<FirstLaunchPage tryOpenVault={tryOpenVault} onVaultOpened={onVaultOpened} />);
  const openCard = screen.getByRole("button", { name: /^Open an existing vault/ });
  return { openCard, onVaultOpened };
}

test("shows the page's text, both cards and the app's version", async () => {
  mockIPC(() => "0.2.0");
  const { openCard } = renderPage();

  expect(await screen.findByText("Free and open source · v0.2.0 beta")).toBeVisible();
  expect(screen.getByRole("heading", { name: "Shuchu" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "YOUR COURSES fill the circle" })).toBeVisible();
  expect(screen.getByRole("button", { name: /^Create a new vault/ })).toBeVisible();
  expect(openCard).toBeVisible();

  const main = screen.getByRole("main");
  for (const text of [
    "BETA",
    "集中 · SHOO-CHOO · CONCENTRATION",
    "Choose a folder for your studies. Shuchu keeps your courses and lesson boards there as plain files. No account, no cloud, works offline.",
    "Choose an empty folder and Shuchu sets it up for you.",
    "Choose a folder you already use with Shuchu.",
    "A vault is a normal folder: one subfolder per course, one file per lesson. Back it up, sync it or open it in any file manager.",
    "Each lesson you study gets a seal and a date. Over time your vault fills with proof of the work.",
  ]) {
    expect(main).toHaveTextContent(text);
  }
});

test("Create a new vault does nothing when clicked", async () => {
  const rust = vi.fn(() => "0.2.0");
  mockIPC(rust);
  const tryOpenVault = vi.fn(async () => false);
  renderPage(tryOpenVault);
  await screen.findByText(/v0\.2\.0/);
  rust.mockClear();

  const card = screen.getByRole("button", { name: /^Create a new vault/ });
  await userEvent.click(card);

  expect(rust).not.toHaveBeenCalled();
  expect(tryOpenVault).not.toHaveBeenCalled();
  expect(card).toBeVisible();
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

test("keeps the card working when no vault is opened or opening fails", async () => {
  mockIPC(() => "0.2.0");
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const tryOpenVault = vi.fn(async () => false).mockRejectedValueOnce(new Error("Rust failed"));
  const { openCard, onVaultOpened } = renderPage(tryOpenVault);

  await userEvent.click(openCard);
  await userEvent.click(openCard);
  await userEvent.click(openCard);

  expect(tryOpenVault).toHaveBeenCalledTimes(3);
  expect(onVaultOpened).not.toHaveBeenCalled();
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
});
