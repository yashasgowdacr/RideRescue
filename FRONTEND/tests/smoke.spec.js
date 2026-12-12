import { test, expect } from "@playwright/test";

test("public RideRescue landing page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("RideRescue").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /sign in/i })).toBeVisible();
});

test("registration page is reachable", async ({ page }) => {
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: /join riderescue/i })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
});
