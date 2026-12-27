import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FolderPlus } from "lucide-react";
import { expect, test, vi } from "vitest";
import Button from "@/shared/components/Button/Button";

test("shows its label, hides its icon and calls onClick with the mouse and keyboard", async () => {
  const onClick = vi.fn();
  render(<Button icon={FolderPlus} label="A label" onClick={onClick} />);
  const button = screen.getByRole("button", { name: "A label" });

  expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");

  await userEvent.click(button);
  expect(button).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard(" ");

  expect(onClick).toHaveBeenCalledTimes(3);
});
