import { render, screen } from "@testing-library/react";
import { BookOpen } from "lucide-react";
import { expect, test } from "vitest";
import SidebarItem from "@/features/vault/components/SidebarItem/SidebarItem";

test("shows its label and what is inside", () => {
  render(
    <SidebarItem icon={BookOpen} label="A feature">
      <button type="button">An action</button>
    </SidebarItem>,
  );

  expect(screen.getByRole("heading", { name: "A feature" })).toBeVisible();
  expect(screen.getByRole("button", { name: "An action" })).toBeVisible();
});
