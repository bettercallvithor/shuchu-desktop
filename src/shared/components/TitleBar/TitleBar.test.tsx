import { emit } from "@tauri-apps/api/event";
import { mockIPC, mockWindows } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import TitleBar from "@/shared/components/TitleBar/TitleBar";

/**
 * Answers in place of Tauri for the window. A test says whether it's maximized, and `act` gets the
 * name of each other window command.
 */
function fakeWindow() {
  const fake = { maximized: false, act: vi.fn(), showErrorDialog: vi.fn() };
  mockWindows("main");
  mockIPC(
    (command, args) => {
      if (command === "plugin:window|is_maximized") return fake.maximized;
      if (command.startsWith("plugin:window|")) return fake.act(command);
      if (command === "show_error_dialog") return fake.showErrorDialog(args);
    },
    { shouldMockEvents: true },
  );
  return fake;
}

/** Says that the window changed size, as Tauri does. */
function resize() {
  return emit("tauri://resize", { width: 960, height: 632 });
}

test("asks for each button's action, and follows whether the window is maximized", async () => {
  const fake = fakeWindow();
  fake.maximized = true;
  render(<TitleBar />);

  await userEvent.click(await screen.findByRole("button", { name: "Restore" }));
  fake.maximized = false;
  await resize();
  await userEvent.click(await screen.findByRole("button", { name: "Maximize" }));
  fake.maximized = true;
  await resize();
  expect(await screen.findByRole("button", { name: "Restore" })).toBeVisible();

  await userEvent.click(screen.getByRole("button", { name: "Minimize" }));
  await userEvent.click(screen.getByRole("button", { name: "Close" }));

  expect(fake.act.mock.calls).toEqual([
    ["plugin:window|toggle_maximize"],
    ["plugin:window|toggle_maximize"],
    ["plugin:window|minimize"],
    ["plugin:window|close"],
  ]);
  expect(fake.showErrorDialog).not.toHaveBeenCalled();
});

test("says that something went wrong when the system refuses a button", async () => {
  const fake = fakeWindow();
  fake.act.mockImplementation(() => {
    throw "Not allowed";
  });
  render(<TitleBar />);

  await userEvent.click(screen.getByRole("button", { name: "Minimize" }));

  expect(fake.showErrorDialog).toHaveBeenCalledExactlyOnceWith({
    title: "Something went wrong",
    text: "Shuchu couldn't do this. Try again.",
  });
});
