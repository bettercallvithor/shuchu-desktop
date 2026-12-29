import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import VaultList from "@/features/vault/components/VaultList/VaultList";
import type { ListedVault } from "@/features/vault/commands/listVaults";

const studies: ListedVault = {
  id: "1",
  name: "Studies",
  path: "C:\\Users\\ana\\Studies",
  shownPath: "~\\Studies",
  lastOpened: new Date().toISOString(),
};
const languages: ListedVault = {
  id: "2",
  name: "Languages",
  path: "C:\\Users\\ana\\School\\Languages",
  shownPath: "~\\School\\Languages",
  lastOpened: new Date(2025, 11, 9).toISOString(),
};
const music: ListedVault = {
  id: "3",
  name: "Music",
  path: "D:\\Music",
  shownPath: "D:\\Music",
  lastOpened: new Date(2025, 10, 2).toISOString(),
};

/** Renders the list, and gives its `onOpen`. Without an `onRemove`, no vault is ever removed. */
function renderList(vaults: ListedVault[], onRemove = vi.fn(async () => false)) {
  const onOpen = vi.fn();
  render(<VaultList vaults={vaults} onOpen={onOpen} onRemove={onRemove} />);
  return onOpen;
}

function searchFor(text: string) {
  return userEvent.type(screen.getByRole("textbox", { name: "Search your vaults" }), text);
}

test("shows the last opened vault, and the others in a list", () => {
  renderList([studies, languages, music]);

  expect(screen.getByRole("heading", { name: "YOUR VAULTS · 3" })).toBeVisible();
  expect(screen.getByText("Studies")).toBeVisible();
  expect(screen.getByText("LAST OPENED")).toBeVisible();
  expect(screen.getByText("~\\Studies")).toBeVisible();
  expect(screen.getByText("· today")).toBeVisible();

  const [first, second] = within(screen.getByRole("list")).getAllByRole("listitem");
  expect(within(first).getByText("Languages")).toBeVisible();
  expect(within(first).getByText("~\\School\\Languages")).toBeVisible();
  expect(within(first).getByText("Dec 9, 2025")).toBeVisible();
  expect(within(second).getByText("Music")).toBeVisible();
});

test("shows no list when there is only one vault", () => {
  renderList([studies]);

  expect(screen.getByRole("button", { name: "Open Studies" })).toBeVisible();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("filters the list, and keeps the last opened vault and the number of vaults", async () => {
  renderList([studies, languages, music]);

  await searchFor("LANG");

  expect(screen.getByRole("button", { name: /^Languages/ })).toBeVisible();
  expect(screen.queryByText("Music")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Open Studies" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "YOUR VAULTS · 3" })).toBeVisible();
});

test("shows only the last opened vault when no other matches the search", async () => {
  renderList([studies, languages]);

  await searchFor("history");

  expect(screen.getByRole("button", { name: "Open Studies" })).toBeVisible();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "YOUR VAULTS · 2" })).toBeVisible();
});

test("finds a vault by its path", async () => {
  renderList([studies, languages]);

  await searchFor("~\\School");

  expect(screen.getByRole("button", { name: /^Languages/ })).toBeVisible();
});

test("finds a name typed with or without its accents", async () => {
  // macOS can store the accent as a character of its own.
  const name = "Matemática".normalize("NFD");
  renderList([studies, { ...music, name }]);

  await searchFor("matematica");
  expect(screen.getByRole("list")).toHaveTextContent(name);

  await userEvent.clear(screen.getByRole("textbox"));
  await searchFor("matemática");
  expect(screen.getByRole("list")).toHaveTextContent(name);
});

test("finds only the exact text when it has a |", async () => {
  renderList([studies, { ...languages, name: "Math|Music" }, music]);

  await searchFor("Math|Music");

  expect(screen.getByRole("button", { name: /^Math\|Music/ })).toBeVisible();
  expect(screen.queryByText("Music")).not.toBeInTheDocument();
});

test("opens the last opened vault", async () => {
  const onOpen = renderList([studies, languages]);

  await userEvent.click(screen.getByRole("button", { name: "Open Studies" }));

  expect(onOpen).toHaveBeenCalledExactlyOnceWith("C:\\Users\\ana\\Studies");
});

test("opens a vault from the list with a click and with the keyboard", async () => {
  const onOpen = renderList([studies, languages]);
  const row = screen.getByRole("button", { name: /^Languages/ });

  await userEvent.click(row);
  expect(row).toHaveFocus();
  await userEvent.keyboard("{Enter}");

  expect(onOpen.mock.calls).toEqual([
    ["C:\\Users\\ana\\School\\Languages"],
    ["C:\\Users\\ana\\School\\Languages"],
  ]);
});

test("gives the vault of each X to remove, without opening it", async () => {
  const onRemove = vi.fn(async () => false);
  const onOpen = renderList([studies, languages, music], onRemove);

  await userEvent.click(screen.getByRole("button", { name: "Remove Studies from the list" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove Music from the list" }));

  expect(onRemove.mock.calls).toEqual([[studies], [music]]);
  expect(onOpen).not.toHaveBeenCalled();
});

test("clears the search only when the vault is removed", async () => {
  const onRemove = vi.fn(async () => false).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  renderList([studies, languages, music], onRemove);
  await searchFor("lang");
  const removeButton = screen.getByRole("button", { name: "Remove Languages from the list" });

  await userEvent.click(removeButton);
  expect(screen.getByRole("textbox")).toHaveValue("lang");

  await userEvent.click(removeButton);
  expect(screen.getByRole("textbox")).toHaveValue("");
  expect(screen.getByText("Music")).toBeVisible();
});
