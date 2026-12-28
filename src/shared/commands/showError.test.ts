import type { InvokeArgs } from "@tauri-apps/api/core";
import { mockIPC } from "@tauri-apps/api/mocks";
import { expect, test, vi } from "vitest";
import { CantCallReasonId } from "@/shared/answer";
import { showError } from "@/shared/commands/showError";

test("answers the user's choice, and changes the title of an unexpected reason", async () => {
  const rust = vi.fn((_command: string, _args?: InvokeArgs) => ({
    ok: true,
    value: true,
    reason: null,
  }));
  mockIPC(rust);
  const title = "This can't be counted";
  const text = "There are too many.";
  const buttons: [string, string] = ["Count again", "Stop"];

  expect(await showError(title, { id: "cantCount", text }, buttons)).toBe(true);
  expect(rust).toHaveBeenLastCalledWith("show_error", { title, text, buttons });

  await showError(title, { id: CantCallReasonId.Unexpected, text });
  expect(rust).toHaveBeenLastCalledWith("show_error", { title: "Something went wrong", text });
});

test("answers false when the message can't be shown", async () => {
  mockIPC(() => {
    throw "Command show_error not found";
  });
  const reason = { id: "cantCount", text: "There are too many." };

  expect(await showError("This can't be counted", reason)).toBe(false);
});
