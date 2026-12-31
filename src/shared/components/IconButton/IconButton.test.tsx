import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { X } from "lucide-react";
import { expect, test, vi } from "vitest";
import IconButton from "@/shared/components/IconButton/IconButton";

test("has its ariaLabel as its name, hides its icon and calls onClick", async () => {
  const onClick = vi.fn();
  render(
    <IconButton icon={X} ariaLabel="A label" iconSize={14} iconLine={1.6} onClick={onClick} />,
  );
  const button = screen.getByRole("button", { name: "A label" });

  expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");

  await userEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});
