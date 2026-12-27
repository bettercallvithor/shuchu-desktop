import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Footer from "@/features/launch/components/Footer/Footer";

test("shows the app's version", async () => {
  mockIPC(() => "0.2.0");
  render(<Footer />);

  expect(await screen.findByText("Free and open source · v0.2.0 beta")).toBeVisible();
});

test("leaves the version out when it can't be read", async () => {
  mockIPC(() => {
    throw new Error("Rust failed");
  });
  render(<Footer />);

  expect(await screen.findByText("Free and open source")).toBeVisible();
});
