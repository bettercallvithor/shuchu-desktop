import type { InvokeArgs } from "@tauri-apps/api/core";
import { mockIPC } from "@tauri-apps/api/mocks";
import { expect, test, vi } from "vitest";
import { showYesNoDialog } from "@/shared/commands/showYesNoDialog";

const title = "Seals";
const text = "Count them again?";

test.each([true, false])("answers %s, as the user chose", async (choseYes) => {
  const rust = vi.fn((_command: string, _args?: InvokeArgs) => ({
    ok: true,
    value: choseYes,
    reason: null,
  }));
  mockIPC(rust);

  expect(await showYesNoDialog(title, text)).toBe(choseYes);
  expect(rust).toHaveBeenCalledExactlyOnceWith("show_yes_no_dialog", { title, text });
});

test("says that something went wrong and answers false when the dialog can't be shown", async () => {
  const rust = vi.fn((command: string, _args?: InvokeArgs) => {
    if (command === "show_yes_no_dialog") throw "Command show_yes_no_dialog not found";
    return { ok: true, value: true, reason: null };
  });
  mockIPC(rust);

  expect(await showYesNoDialog(title, text)).toBe(false);
  expect(rust).toHaveBeenLastCalledWith("show_error", {
    title: "Something went wrong",
    text: "Shuchu couldn't do this. Try again.",
  });
});
