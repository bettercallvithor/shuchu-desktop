import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Badge from "@/shared/components/Badge/Badge";

test("shows its label in both variants", () => {
  render(
    <>
      <Badge variant="outlined" label="An outlined label" />
      <Badge variant="filled" label="A filled label" />
    </>,
  );

  expect(screen.getByText("An outlined label")).toBeVisible();
  expect(screen.getByText("A filled label")).toBeVisible();
});
