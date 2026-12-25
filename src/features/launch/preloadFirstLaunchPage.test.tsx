import { mockIPC } from "@tauri-apps/api/mocks";
import { render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import FirstLaunchPage from "@/features/launch/FirstLaunchPage";
import { preloadFirstLaunchPage } from "@/features/launch/preloadFirstLaunchPage";

const never = () => new Promise<never>(() => {});
const loadFont = vi.fn<(font: string, text: string) => Promise<unknown>>();
const loadImage = vi.fn<() => Promise<unknown>>();

class FakeImage {
  onload = () => {};
  onerror = () => {};
  set src(_: string) {
    loadImage().then(this.onload, this.onerror);
  }
}

// jsdom has no `document.fonts` and doesn't load images.
beforeEach(() => {
  vi.useFakeTimers();
  const fonts = Object.assign([{ family: "A font", weight: "700" }], { load: loadFont });
  Object.defineProperty(document, "fonts", { value: fonts, configurable: true });
  vi.stubGlobal("Image", FakeImage);
});

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(document, "fonts");
  vi.unstubAllGlobals();
});

/** Starts loading, and answers a function that is called when the page can appear. */
async function startLoading() {
  const ready = vi.fn();
  preloadFirstLaunchPage().then(ready);
  await vi.advanceTimersByTimeAsync(0);
  return ready;
}

test("asks for the font files of every character on the page", async () => {
  loadFont.mockResolvedValue([]);
  loadImage.mockResolvedValue(undefined);
  mockIPC(() => "0.1.0");
  const { container } = render(<FirstLaunchPage tryOpenVault={never} onVaultOpened={() => {}} />);
  await startLoading();

  const [font, characters] = loadFont.mock.lastCall!;
  expect(font).toBe("700 1em A font");
  // The Latin characters share one file, so any of them loads it.
  const others = container.textContent.match(/[^\u0000-\u00ff]/g) ?? [];
  expect([...characters]).toEqual(expect.arrayContaining(["A", ...others]));
});

test.each([
  ["fonts", loadFont, loadImage],
  ["images", loadImage, loadFont],
])("waits for the %s, but for one second at most", async (_, slow, fast) => {
  slow.mockImplementation(never);
  fast.mockResolvedValue(undefined);
  const ready = await startLoading();

  await vi.advanceTimersByTimeAsync(999);
  expect(ready).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(ready).toHaveBeenCalledOnce();
});

test("ends when everything is loaded or has failed", async () => {
  loadFont.mockRejectedValue(new Error("No font"));
  loadImage.mockRejectedValueOnce(new Error("No image")).mockResolvedValue(undefined);

  expect(await startLoading()).toHaveBeenCalledOnce();
});
