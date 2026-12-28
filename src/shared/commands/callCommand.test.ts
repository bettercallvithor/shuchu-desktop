import type { InvokeArgs } from "@tauri-apps/api/core";
import { mockIPC } from "@tauri-apps/api/mocks";
import { expect, test, vi } from "vitest";
import { CantCallReasonId } from "@/shared/answer";
import { callCommand } from "@/shared/commands/callCommand";

test("logs a refused call and gives the unexpected answer, even when the log fails", async () => {
  const refuse = vi.fn((command: string, _args?: InvokeArgs) => {
    throw `Command ${command} not found`;
  });
  mockIPC(refuse);

  expect(await callCommand("count_seals")).toEqual({
    ok: false,
    value: null,
    reason: { id: CantCallReasonId.Unexpected, text: "Shuchu couldn't do this. Try again." },
  });
  expect(refuse).toHaveBeenLastCalledWith(
    "plugin:log|log",
    expect.objectContaining({
      message: "Can't call count_seals: Command count_seals not found",
    }),
  );
});
