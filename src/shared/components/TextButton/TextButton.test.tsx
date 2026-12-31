import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Folder } from "lucide-react";
import { expect, test, vi } from "vitest";
import TextButton from "@/shared/components/TextButton/TextButton";

test("has its ariaLabel as its name, hides its icon and calls onClick", async () => {
  const onClick = vi.fn();
  render(
    <TextButton icon={Folder} ariaLabel="A label" onClick={onClick}>
      A text
    </TextButton>,
  );
  const button = screen.getByRole("button", { name: "A label" });

  expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");

  await userEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});
