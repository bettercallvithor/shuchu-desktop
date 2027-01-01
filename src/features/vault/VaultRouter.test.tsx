import { mockIPC } from "@tauri-apps/api/mocks";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import VaultRouter from "@/features/vault/VaultRouter";
import type { ListedVault } from "@/features/vault/commands/listVaults";
import type { Answer } from "@/shared/answer";

const studies: ListedVault = {
  id: "1",
  name: "Studies",
  path: "/home/ana/Studies",
  shownPath: "~/Studies",
  lastOpened: "2026-12-25T14:30:00Z",
};

test("shows nothing until Rust answers with the list, and then the page", async () => {
  let answer!: (vaults: ListedVault[]) => void;
  const listVaults = vi.fn(
    () =>
      new Promise<Answer<ListedVault[], never>>((resolve) => {
        answer = (vaults) => resolve({ ok: true, value: vaults, reason: null });
      }),
  );
  mockIPC((command) => {
    if (command === "list_vaults") return listVaults();
    return "0.2.0";
  });
  const { container } = render(<VaultRouter vaultContent="Some content" />);

  await vi.waitFor(() => expect(listVaults).toHaveBeenCalledOnce());
  expect(container).toBeEmptyDOMElement();

  answer([studies]);
  expect(await screen.findByRole("heading", { name: "Welcome back." })).toBeVisible();
});
