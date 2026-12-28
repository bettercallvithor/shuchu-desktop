import { mockIPC } from "@tauri-apps/api/mocks";
import { expect, test } from "vitest";
import { CantCallReasonId } from "@/shared/answer";
import { callCommand } from "@/shared/commands/callCommand";

test("gives the unexpected answer when the call is refused", async () => {
  mockIPC((command) => {
    throw `Command ${command} not found`;
  });

  expect(await callCommand("count_seals")).toEqual({
    ok: false,
    value: null,
    reason: { id: CantCallReasonId.Unexpected, text: "Shuchu couldn't do this. Try again." },
  });
});
