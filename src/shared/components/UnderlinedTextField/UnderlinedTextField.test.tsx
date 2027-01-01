import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import UnderlinedTextField from "@/shared/components/UnderlinedTextField/UnderlinedTextField";

test("has its label as its name, and gives the new text when the user types", async () => {
  const onChange = vi.fn();
  render(
    <UnderlinedTextField
      label="A label"
      placeholder="A placeholder"
      value="Mat"
      onChange={onChange}
    />,
  );

  await userEvent.type(screen.getByRole("textbox", { name: "A label" }), "h");

  expect(onChange).toHaveBeenCalledExactlyOnceWith("Math");
});
