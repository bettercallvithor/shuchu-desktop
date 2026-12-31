import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Folder } from "lucide-react";
import { expect, test, vi } from "vitest";
import TextField from "@/shared/components/TextField/TextField";

test("has its ariaLabel as its name, and gives the new text when the user types", async () => {
  const onChange = vi.fn();
  render(
    <TextField
      icon={Folder}
      ariaLabel="A label"
      placeholder="A placeholder"
      value="Mat"
      onChange={onChange}
    />,
  );

  await userEvent.type(screen.getByRole("textbox", { name: "A label" }), "h");

  expect(onChange).toHaveBeenCalledExactlyOnceWith("Math");
});
