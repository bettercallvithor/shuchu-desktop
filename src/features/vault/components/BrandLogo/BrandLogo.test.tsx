import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import BrandLogo from "@/features/vault/components/BrandLogo/BrandLogo";

test("shows the logo as the heading, the BETA badge and the tagline", () => {
  const { container } = render(<BrandLogo size="large" />);

  expect(screen.getByRole("heading", { level: 1, name: "Shuchu" })).toBeVisible();
  expect(screen.getByText("BETA")).toBeVisible();
  expect(container).toHaveTextContent("集中 · SHOO-CHOO · CONCENTRATION");
});

test("shows the small logo with the BETA badge and no tagline", () => {
  const { container } = render(<BrandLogo size="small" />);

  expect(screen.getByRole("heading", { level: 1, name: "Shuchu" })).toBeVisible();
  expect(screen.getByText("BETA")).toBeVisible();
  expect(container).not.toHaveTextContent("CONCENTRATION");
});
