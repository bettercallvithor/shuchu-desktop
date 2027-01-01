import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import PigmentPicker from "@/features/course/components/PigmentPicker/PigmentPicker";

test("names the six pigments, shows the selected one and gives the one the user chooses", async () => {
  const onChange = vi.fn();
  render(<PigmentPicker value="matcha" onChange={onChange} />);

  expect(screen.getAllByRole("radio").map((pigment) => pigment.ariaLabel)).toEqual([
    "Indigo",
    "Persimmon",
    "Matcha",
    "Yamabuki",
    "Wisteria",
    "Mouse grey",
  ]);
  expect(screen.getByRole("radio", { checked: true })).toHaveAccessibleName("Matcha");
  expect(screen.getByText("Matcha")).toBeVisible();

  await userEvent.click(screen.getByRole("radio", { name: "Mouse grey" }));

  expect(onChange).toHaveBeenCalledExactlyOnceWith("mouseGrey");
});

test("is one stop for Tab, and the arrow keys choose the next or the previous pigment", async () => {
  const onChange = vi.fn();
  render(<PigmentPicker value="matcha" onChange={onChange} />);

  await userEvent.tab();
  expect(screen.getByRole("radio", { name: "Matcha" })).toHaveFocus();

  await userEvent.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenLastCalledWith("yamabuki");
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(onChange).toHaveBeenLastCalledWith("persimmon");
});
