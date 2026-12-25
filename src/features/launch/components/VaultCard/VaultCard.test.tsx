import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FolderPlus } from "lucide-react";
import { expect, test, vi } from "vitest";
import VaultCard from "@/features/launch/components/VaultCard/VaultCard";

function renderCard(onClick?: () => void) {
  render(
    <VaultCard
      variant="primary"
      icon={FolderPlus}
      title="A title"
      description="A description"
      onClick={onClick}
    />,
  );
  return screen.getByRole("button");
}

test("is a button with its title and description, and hides its icons", () => {
  const card = renderCard();

  expect(card).toHaveTextContent("A title");
  expect(card).toHaveTextContent("A description");
  const icons = card.querySelectorAll("svg");
  expect(icons).toHaveLength(2);
  for (const icon of icons) expect(icon).toHaveAttribute("aria-hidden", "true");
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
