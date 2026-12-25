import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import VaultCard from "@/features/launch/components/VaultCard/VaultCard";

function renderCard(onClick?: () => void) {
  render(
    <VaultCard
      variant="primary"
      icon="icon.svg"
      title="A title"
      description="A description"
      onClick={onClick}
    />,
  );
  return screen.getByRole("button");
}

test("is a button with its title and description, and hides its image", () => {
  const card = renderCard();

  expect(card).toHaveTextContent("A title");
  expect(card).toHaveTextContent("A description");
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

test("calls onClick when clicked and with the keyboard", async () => {
  const onClick = vi.fn();
  const card = renderCard(onClick);

  await userEvent.click(card);
  expect(card).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard(" ");

  expect(onClick).toHaveBeenCalledTimes(3);
});
