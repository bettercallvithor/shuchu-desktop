import { mockIPC } from "@tauri-apps/api/mocks";
import { renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { useActionLock } from "@/shared/hooks/useActionLock";

test("says that something went wrong when the action throws, and runs the next one", async () => {
  const showErrorDialog = vi.fn();
  mockIPC((command, args) => {
    if (command === "show_error_dialog") showErrorDialog(args);
  });
  const { result } = renderHook(() => useActionLock());

  const failed = await result.current(async () => {
    throw new Error("The action failed");
  });
  expect(failed).toBeUndefined();
  expect(showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Something went wrong",
    text: "Shuchu couldn't do this. Try again.",
  });

  expect(await result.current(async () => "done")).toBe("done");
});
