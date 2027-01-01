import type { InvokeArgs } from "@tauri-apps/api/core";
import { mockIPC, mockWindows } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import App from "@/App";
import { CantListVaults, type ListedVault } from "@/features/vault/commands/listVaults";
import { CantOpenVaultId, type OpenedVault } from "@/features/vault/commands/openVault";
import { CantPickFolder } from "@/features/vault/commands/pickFolder";
import { CantRemoveFromList } from "@/features/vault/commands/removeFromList";
import { CantSetUpVault } from "@/features/vault/commands/setUpVault";
import type { Answer } from "@/shared/answer";

const studies: ListedVault = {
  id: "3f2b8c1e-9d47-4a6b-8e15-7c0d2f9a4b63",
  name: "Studies",
  path: "/home/ana/Studies",
  shownPath: "~/Studies",
  lastOpened: "2026-12-25T14:30:00Z",
};
const music: ListedVault = {
  id: "b81d5f07-2c6e-4f39-a0d4-91e3c75a6d28",
  name: "Music",
  path: "/home/ana/Music",
  shownPath: "~/Music",
  lastOpened: "2026-12-20T09:15:00Z",
};

/** The answer of a command that worked. */
function success<Value>(value: Value): Answer<Value, never> {
  return { ok: true, value, reason: null };
}

/** The answer of a command that failed. */
function failure<Id extends string>(id: Id, text: string): Answer<never, Id> {
  return { ok: false, value: null, reason: { id, text } };
}

/** The answer of `open_vault` for a folder that isn't set up as a vault yet. */
const notAVault = failure(CantOpenVaultId.NotAVault, "This folder isn't a vault yet.");

/** Takes the place of a command that Tauri refuses to call. */
function refuse(): never {
  throw "Command not found";
}

/**
 * Answers in place of Rust, and gives the function of each command, so that a test can change its
 * answer. At first, Studies is on the list, the user chooses the folder Music in the picker, every
 * folder is a vault, every command works, and the user never chooses the first button of a dialog.
 * The window isn't maximized.
 */
function fakeRust() {
  const rust = {
    listVaults: vi.fn(
      ():
        | Answer<ListedVault[], CantListVaults>
        | Promise<Answer<ListedVault[], CantListVaults>> => success([studies]),
    ),
    pickFolder: vi.fn(
      (): Answer<string | null, CantPickFolder> | Promise<Answer<string | null, CantPickFolder>> =>
        success("/home/ana/Music"),
    ),
    openVault: vi.fn((args?: InvokeArgs): Answer<OpenedVault, CantOpenVaultId> => {
      const { path } = args as { path: string };
      return success({ path, shownPath: path.replace("/home/ana", "~") });
    }),
    closeVault: vi.fn((): Answer<null, never> => success(null)),
    setUpVault: vi.fn((_args?: InvokeArgs): Answer<null, CantSetUpVault> => success(null)),
    removeFromList: vi.fn((_args?: InvokeArgs): Answer<null, CantRemoveFromList> => success(null)),
    showErrorDialog: vi.fn((_args?: InvokeArgs): Answer<boolean, never> => success(false)),
    showYesNoDialog: vi.fn(
      (_args?: InvokeArgs): Answer<boolean, never> | Promise<Answer<boolean, never>> =>
        success(false),
    ),
  };
  mockWindows("main");
  mockIPC(
    (command, args) => {
      if (command === "plugin:window|is_maximized") return false;
      if (command === "list_vaults") return rust.listVaults();
      if (command === "pick_folder") return rust.pickFolder();
      if (command === "open_vault") return rust.openVault(args);
      if (command === "close_vault") return rust.closeVault();
      if (command === "set_up_vault") return rust.setUpVault(args);
      if (command === "remove_from_list") return rust.removeFromList(args);
      if (command === "show_error_dialog") return rust.showErrorDialog(args);
      if (command === "show_yes_no_dialog") return rust.showYesNoDialog(args);
      return "0.1.0";
    },
    { shouldMockEvents: true },
  );
  return rust;
}

test("sets up a folder from the picker only after a yes, and stays on the page until then", async () => {
  const rust = fakeRust();
  rust.listVaults.mockReturnValue(success([]));
  rust.pickFolder.mockReturnValueOnce(success(null));
  // For the no and for the yes, until the folder is set up.
  rust.openVault.mockReturnValueOnce(notAVault).mockReturnValueOnce(notAVault);
  render(<App />);
  const card = await screen.findByRole("button", { name: /^Open an existing vault/ });

  await userEvent.click(card); // Closes the picker.
  expect(rust.pickFolder).toHaveBeenCalledOnce();
  expect(rust.openVault).not.toHaveBeenCalled();

  await userEvent.click(card); // Says no to using the folder as a vault.
  expect(rust.openVault).toHaveBeenCalledExactlyOnceWith({ path: "/home/ana/Music" });
  expect(rust.showYesNoDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Shuchu",
    text: "This folder isn't a vault. Use it as one?",
  });
  expect(rust.setUpVault).not.toHaveBeenCalled();
  expect(card).toBeVisible();

  rust.showYesNoDialog.mockReturnValueOnce(success(true));
  await userEvent.click(card);
  expect(rust.showYesNoDialog).toHaveBeenCalledTimes(2); // Once for each click.
  expect(rust.setUpVault).toHaveBeenCalledExactlyOnceWith({ path: "/home/ana/Music" });
  expect(await screen.findByRole("heading", { name: "Start with a course" })).toBeVisible();
  expect(rust.openVault).toHaveBeenCalledTimes(3);
  expect(rust.openVault).toHaveBeenLastCalledWith({ path: "/home/ana/Music" });
  expect(card).not.toBeInTheDocument();
  expect(rust.showErrorDialog).not.toHaveBeenCalled();
  expect(rust.listVaults).toHaveBeenCalledOnce();
});

test("creates a vault without a question, but not over a damaged one", async () => {
  const rust = fakeRust();
  const text = "The vault is damaged.";
  rust.listVaults.mockReturnValue(success([]));
  rust.pickFolder.mockReturnValueOnce(success(null));
  rust.openVault
    .mockReturnValueOnce(failure(CantOpenVaultId.Damaged, text))
    .mockReturnValueOnce(notAVault);
  render(<App />);
  const card = await screen.findByRole("button", { name: /^Create a new vault/ });

  await userEvent.click(card); // Closes the picker.
  expect(rust.pickFolder).toHaveBeenCalledOnce();
  expect(rust.openVault).not.toHaveBeenCalled();
  expect(rust.setUpVault).not.toHaveBeenCalled();
  expect(rust.showErrorDialog).not.toHaveBeenCalled();
  expect(card).toBeVisible();

  await userEvent.click(card); // Chooses a damaged vault.
  expect(rust.showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "This folder can't be opened",
    text,
  });
  expect(rust.setUpVault).not.toHaveBeenCalled();

  await userEvent.click(card); // Chooses a folder that isn't a vault.
  expect(await screen.findByRole("heading", { name: "Start with a course" })).toBeVisible();
  expect(rust.setUpVault).toHaveBeenCalledExactlyOnceWith({ path: "/home/ana/Music" });
  expect(rust.openVault).toHaveBeenCalledTimes(3);
  expect(rust.showYesNoDialog).not.toHaveBeenCalled();
  expect(rust.showErrorDialog).toHaveBeenCalledOnce();
});

test("creating a vault in a folder that is already one only opens it", async () => {
  const rust = fakeRust();
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: "Create a new vault" }));

  expect(await screen.findByRole("heading", { name: "Start with a course" })).toBeVisible();
  expect(rust.openVault).toHaveBeenCalledExactlyOnceWith({ path: "/home/ana/Music" });
  expect(rust.setUpVault).not.toHaveBeenCalled();
});

test("ignores both cards while the folder picker is open", async () => {
  const rust = fakeRust();
  rust.listVaults.mockReturnValue(success([]));
  let chooseFolder = () => {};
  rust.pickFolder.mockReturnValueOnce(
    new Promise((resolve) => {
      chooseFolder = () => resolve(success("/home/ana/Music"));
    }),
  );
  render(<App />);
  const openCard = await screen.findByRole("button", { name: /^Open an existing vault/ });

  await userEvent.click(openCard);
  await userEvent.click(openCard);
  await userEvent.click(screen.getByRole("button", { name: /^Create a new vault/ }));
  expect(rust.pickFolder).toHaveBeenCalledOnce();

  chooseFolder();
  expect(await screen.findByRole("heading", { name: "Start with a course" })).toBeVisible();
  expect(rust.openVault).toHaveBeenCalledExactlyOnceWith({ path: "/home/ana/Music" });
});

test("does one thing at a time on \"Your vaults\"", async () => {
  const rust = fakeRust();
  let closePicker = () => {};
  rust.pickFolder.mockReturnValueOnce(
    new Promise((resolve) => {
      closePicker = () => resolve(success(null));
    }),
  );
  rust.showYesNoDialog.mockReturnValueOnce(new Promise(() => {})); // The removal never ends.
  render(<App />);
  const openFolderButton = await screen.findByRole("button", { name: "Open another folder…" });
  const createButton = screen.getByRole("button", { name: "Create a new vault" });
  const openButton = screen.getByRole("button", { name: "Open Studies" });
  const removeButton = screen.getByRole("button", { name: "Remove Studies from the list" });

  await userEvent.click(openFolderButton);
  await userEvent.click(createButton);
  await userEvent.click(openButton);
  await userEvent.click(removeButton);
  expect(rust.pickFolder).toHaveBeenCalledOnce();
  expect(rust.showYesNoDialog).not.toHaveBeenCalled();

  closePicker();
  await userEvent.click(removeButton);
  await userEvent.click(createButton);
  await userEvent.click(openButton);
  await userEvent.click(openFolderButton);
  expect(rust.showYesNoDialog).toHaveBeenCalledOnce();
  expect(rust.pickFolder).toHaveBeenCalledOnce();
  expect(rust.openVault).not.toHaveBeenCalled();
});

test("reaches the window buttons with Tab after everything on \"Your vaults\"", async () => {
  fakeRust();
  render(<App />);
  const lastControl = await screen.findByRole("button", { name: "Open another folder…" });
  lastControl.focus();

  for (const name of ["Minimize", "Maximize", "Close"]) {
    await userEvent.tab();
    expect(screen.getByRole("button", { name })).toHaveFocus();
  }
});

test("opens a vault from the list", async () => {
  const rust = fakeRust();
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: "Open Studies" }));

  expect(await screen.findByRole("heading", { name: "Start with a course" })).toBeVisible();
  expect(screen.getByRole("button", { name: /^~\/Studies/ })).toBeVisible();
  expect(rust.openVault).toHaveBeenCalledExactlyOnceWith({ path: studies.path });
  expect(rust.pickFolder).not.toHaveBeenCalled();
  expect(rust.showYesNoDialog).not.toHaveBeenCalled();
});

test("goes back to \"Your vaults\", with the vault just left as the last opened one", async () => {
  const rust = fakeRust();
  let giveNewList = () => {};
  rust.listVaults.mockReturnValueOnce(success([studies, music])).mockReturnValueOnce(
    new Promise((resolve) => {
      giveNewList = () => resolve(success([music, studies]));
    }),
  );
  render(<App />);
  await userEvent.click(await screen.findByRole("button", { name: /^Music/ }));

  await userEvent.click(await screen.findByRole("button", { name: /^~\/Music/ }));
  expect(rust.closeVault).toHaveBeenCalledOnce();
  expect(screen.queryByRole("heading", { name: "Start with a course" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Open Studies" })).not.toBeInTheDocument();

  giveNewList();
  await userEvent.click(await screen.findByRole("button", { name: "Open Music" }));
  expect(await screen.findByRole("button", { name: /^~\/Music/ })).toBeVisible();
  expect(rust.openVault).toHaveBeenCalledTimes(2);
  expect(rust.openVault).toHaveBeenLastCalledWith({ path: music.path });
});

test("goes back to the first launch page when the list can't be read", async () => {
  const rust = fakeRust();
  const text = "Your vaults and their files aren't affected.";
  rust.listVaults
    .mockReturnValueOnce(success([studies]))
    .mockReturnValueOnce(failure(CantListVaults.CantReadList, text));
  render(<App />);
  await userEvent.click(await screen.findByRole("button", { name: "Open Studies" }));

  await userEvent.click(await screen.findByRole("button", { name: /^~\/Studies/ }));

  expect(await screen.findByRole("button", { name: /^Open an existing vault/ })).toBeVisible();
  expect(rust.showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Your list of vaults can't be read",
    text,
  });
});

test("stays in the vault when Tauri refuses to close it", async () => {
  const rust = fakeRust();
  rust.closeVault.mockImplementation(refuse);
  render(<App />);
  await userEvent.click(await screen.findByRole("button", { name: "Open Studies" }));

  await userEvent.click(await screen.findByRole("button", { name: /^~\/Studies/ }));

  expect(rust.showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Something went wrong",
    text: "Shuchu couldn't do this. Try again.",
  });
  expect(screen.getByRole("heading", { name: "Start with a course" })).toBeVisible();
  expect(rust.listVaults).toHaveBeenCalledOnce();
});

test("removes the last opened vault only after a yes, and puts the next one in its place", async () => {
  const rust = fakeRust();
  rust.listVaults.mockReturnValueOnce(success([studies, music]));
  render(<App />);
  const removeButton = await screen.findByRole("button", { name: "Remove Studies from the list" });

  await userEvent.click(removeButton); // Says no.
  expect(rust.showYesNoDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Shuchu",
    text: 'Remove "Studies" from the list?\n\nNothing in its folder changes. Open the folder again to bring it back.',
  });
  expect(rust.removeFromList).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Open Studies" })).toBeVisible();

  rust.showYesNoDialog.mockReturnValueOnce(success(true));
  rust.listVaults.mockReturnValueOnce(success([music]));
  await userEvent.click(removeButton);
  expect(await screen.findByRole("button", { name: "Open Music" })).toBeVisible();
  expect(rust.removeFromList).toHaveBeenCalledExactlyOnceWith({ id: studies.id });
  expect(screen.queryByText("Studies")).not.toBeInTheDocument();
});

test("offers to remove a vault on the list that can't be opened", async () => {
  const rust = fakeRust();
  const text = "The vault is damaged.";
  rust.pickFolder.mockReturnValue(success(studies.path));
  rust.openVault.mockReturnValue(failure(CantOpenVaultId.Damaged, text));
  render(<App />);

  // Keep, with the vault's folder chosen in the picker.
  await userEvent.click(await screen.findByRole("button", { name: "Open another folder…" }));
  expect(rust.showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "This folder can't be opened",
    text,
    buttons: ["Remove from list", "Keep"],
  });
  expect(rust.removeFromList).not.toHaveBeenCalled();
  expect(rust.listVaults).toHaveBeenCalledOnce();

  // Remove from list, with the vault opened from the list.
  rust.showErrorDialog.mockReturnValueOnce(success(true));
  rust.listVaults.mockReturnValueOnce(success([]));
  await userEvent.click(screen.getByRole("button", { name: "Open Studies" }));
  expect(await screen.findByRole("button", { name: /^Open an existing vault/ })).toBeVisible();
  expect(rust.removeFromList).toHaveBeenCalledExactlyOnceWith({ id: studies.id });
});

test.each([
  {
    situation: "the folder isn't on the list",
    button: "Open another folder…",
    openVault: () => failure(CantOpenVaultId.NotFound, "It can't be found."),
    message: { title: "This folder can't be opened", text: "It can't be found." },
  },
  {
    situation: "a vault on the list can't be set up",
    button: "Open Studies",
    openVault: () => notAVault,
    message: {
      title: "This folder can't be opened",
      text: "This folder can't be used as a vault.",
    },
  },
  {
    situation: "Tauri refuses to open a vault on the list",
    button: "Open Studies",
    openVault: refuse,
    message: { title: "Something went wrong", text: "Shuchu couldn't do this. Try again." },
  },
])("only gives the reason when $situation", async ({ button, openVault, message }) => {
  const rust = fakeRust();
  rust.openVault.mockImplementation(openVault);
  // Only for a folder that isn't a vault yet.
  rust.showYesNoDialog.mockReturnValue(success(true));
  rust.setUpVault.mockReturnValue(
    failure(CantSetUpVault.CantSetUp, "This folder can't be used as a vault."),
  );
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: button }));

  expect(rust.showErrorDialog).toHaveBeenCalledExactlyOnceWith(message);
  expect(rust.openVault).toHaveBeenCalledOnce();
});

test("sets nothing up when Tauri refuses to ask about it", async () => {
  const rust = fakeRust();
  rust.openVault.mockReturnValue(notAVault);
  rust.showYesNoDialog.mockImplementation(refuse);
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: "Open another folder…" }));

  expect(rust.showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Something went wrong",
    text: "Shuchu couldn't do this. Try again.",
  });
  expect(rust.setUpVault).not.toHaveBeenCalled();
});

test("removes nothing when Tauri refuses to offer it", async () => {
  const rust = fakeRust();
  rust.openVault.mockReturnValue(failure(CantOpenVaultId.Damaged, "The vault is damaged."));
  rust.showErrorDialog.mockImplementation(refuse);
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: "Open Studies" }));

  expect(rust.showErrorDialog).toHaveBeenCalledOnce();
  expect(rust.removeFromList).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Open Studies" })).toBeVisible();
});

test("says that a vault can't be removed, and keeps it on the page", async () => {
  const rust = fakeRust();
  const text = "Nothing in its folder changed. Try again.";
  rust.openVault.mockReturnValue(failure(CantOpenVaultId.Damaged, "The vault is damaged."));
  rust.showErrorDialog.mockReturnValueOnce(success(true));
  rust.removeFromList.mockReturnValue(failure(CantRemoveFromList.CantRemove, text));
  render(<App />);

  await userEvent.click(await screen.findByRole("button", { name: "Open Studies" }));

  expect(rust.showErrorDialog).toHaveBeenCalledTimes(2);
  expect(rust.showErrorDialog).toHaveBeenLastCalledWith({
    title: "This vault can't be removed from the list",
    text,
  });
  expect(screen.getByRole("button", { name: "Open Studies" })).toBeVisible();
});

test("says why no folder came from the picker, and the next click works", async () => {
  const rust = fakeRust();
  const text = "Its path has characters that Shuchu can't save.";
  rust.pickFolder
    .mockImplementationOnce(refuse)
    .mockReturnValueOnce(failure(CantPickFolder.PathIsNotText, text));
  render(<App />);
  const button = await screen.findByRole("button", { name: "Open another folder…" });

  await userEvent.click(button);
  expect(rust.showErrorDialog).toHaveBeenLastCalledWith({
    title: "Something went wrong",
    text: "Shuchu couldn't do this. Try again.",
  });

  await userEvent.click(button);
  expect(rust.showErrorDialog).toHaveBeenLastCalledWith({
    title: "This folder can't be opened",
    text,
  });

  await userEvent.click(button);
  expect(await screen.findByRole("heading", { name: "Start with a course" })).toBeVisible();
});

test("says that the list can't be read, on top of the first launch page", async () => {
  const rust = fakeRust();
  const text =
    "Your vaults and their files aren't affected. Open a vault from its folder to put it on the list again.";
  rust.listVaults.mockReturnValue(failure(CantListVaults.CantReadList, text));
  render(<App />);

  expect(await screen.findByRole("button", { name: /^Open an existing vault/ })).toBeVisible();
  expect(rust.showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Your list of vaults can't be read",
    text,
  });
});
