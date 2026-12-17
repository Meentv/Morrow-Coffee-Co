import { expect, test, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

async function enterSite(page: Page, path = "/") {
  await page.goto(path);
}

async function openFromHeader(page: Page, name: string) {
  const desktopLink = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name, exact: true });
  if (await desktopLink.isVisible().catch(() => false)) {
    await desktopLink.click();
    return;
  }
  await page.getByRole("button", { name: /Open navigation menu/i }).click();
  await page
    .getByRole("navigation", { name: "Mobile" })
    .getByRole("link", { name, exact: true })
    .click();
}

function productArticles(page: Page) {
  return page.locator('article[aria-labelledby^="item-"]');
}

test.describe("order flow", () => {
  test("browse the menu, add an item, change quantity, and place an order", async ({ page }) => {
    await enterSite(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Some moments are made to be savoured",
    );

    await openFromHeader(page, "Menu");
    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Take your");

    await page.getByRole("searchbox", { name: "Search the menu" }).fill("latte");
    const latteCard = productArticles(page).filter({ hasText: "Honey Oat Latte" });
    await expect(latteCard).toBeVisible();

    await latteCard.getByRole("button", { name: /Add Honey Oat Latte to basket/i }).click();
    await expect(page.getByRole("link", { name: /basket, 1 item/i })).toBeVisible();

    const basket = page.getByRole("complementary");
    await basket.getByRole("button", { name: /Increase quantity of Honey Oat Latte/i }).click();
    await expect(basket.locator("b[aria-describedby='basket-total-note']")).toHaveText("$11.00");

    await page.reload();
    await expect(page.getByRole("link", { name: /basket, 2 items/i })).toBeVisible();

    await page.getByRole("button", { name: /Continue order/i }).click();
    await expect(page).toHaveURL(/\/order$/);

    await page.getByLabel(/First name/i).fill("Ada");
    await page.getByLabel("Email", { exact: true }).fill("ada@example.com");
    await page.getByLabel(/^Phone/i).fill("+234 801 234 5678");

    await page.getByLabel(/Order type/i).selectOption("Local delivery");
    await page.getByRole("button", { name: /Place request/i }).click();
    await expect(page.getByText(/need a delivery address/i)).toBeVisible();

    await page.getByLabel(/Delivery address/i).fill("18 Test Street, Ibadan");

    await page.getByRole("button", { name: /Place request/i }).click();

    await expect(page.getByRole("heading", { name: /Your order request is in/i })).toBeVisible();
    await expect(page.getByText(/Demo mode/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /basket is empty/i })).toBeVisible();
  });

  test("refuses to check out with an empty basket", async ({ page }) => {
    await page.goto("/menu");
    await page.getByRole("button", { name: /Continue order/i }).click();

    await expect(page.getByText(/Your basket is empty — add something first/i)).toBeVisible();
    await expect(page).toHaveURL(/\/menu$/);
  });
});

test.describe("navigation and content", () => {
  test("every page loads with a unique title and one h1", async ({ page }) => {
    const pages = [
      { path: "/", title: /Good coffee, made human/i },
      { path: "/menu", title: /Menu/i },
      { path: "/menu/honey-oat-latte", title: /Honey Oat Latte/i },
      { path: "/shop", title: /Shop coffee beans/i },
      { path: "/shop/first-light", title: /First Light/i },
      { path: "/journal", title: /The Journal/i },
      { path: "/journal/a-simple-way-to-brew-filter-coffee", title: /A simple way to brew/i },
      { path: "/kitchen", title: /Kitchen/i },
      { path: "/order", title: /Order/i },
      { path: "/contact", title: /Contact/i },
      { path: "/privacy", title: /Privacy/i },
      { path: "/terms", title: /Terms/i },
    ];

    for (const entry of pages) {
      await page.goto(entry.path);
      await expect(page).toHaveTitle(entry.title);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
  });

  test("a proposed concept can never be added to the basket", async ({ page }) => {
    await page.goto("/menu/daybreak-latte");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Daybreak Latte");
    await expect(page.getByText(/Price on approval/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Add .* to basket/i })).toHaveCount(0);
  });

  test("smart search opens with the keyboard and finds a drink", async ({ page }) => {
    await enterSite(page);
    await page.keyboard.press("ControlOrMeta+k");

    const dialog = page.getByRole("dialog", { name: /search morrow/i });
    await expect(dialog).toBeVisible();
    await page.getByRole("searchbox", { name: /Search the menu, coffee/i }).fill("croissant");
    await expect(dialog.getByRole("link", { name: /Butter Croissant/i }).first()).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("mobile navigation opens, closes with Escape, and is keyboard reachable", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await enterSite(page);

    const trigger = page.getByRole("button", { name: /Open navigation menu/i });
    await trigger.click();
    await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("navigation", { name: "Mobile" })).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("deep link with ?cat= filters the menu", async ({ page }) => {
    await page.goto("/menu?cat=bakery");
    await expect(page.getByRole("button", { name: "Bakery" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(productArticles(page)).toHaveCount(3);
  });

  test("no page overflows horizontally on a small phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });

    for (const path of ["/", "/menu", "/journal", "/shop", "/kitchen", "/order", "/contact"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("forms", () => {
  test("newsletter validates and confirms", async ({ page }) => {
    await enterSite(page);

    const form = page.getByRole("main").getByLabel("Email address");
    await form.fill("not-an-email");
    await page.getByRole("main").getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByText(/Enter a valid email address/i)).toBeVisible();

    await form.fill("you@email.com");
    await page.getByRole("main").getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByRole("main").getByText(/You’re on the list/i)).toBeVisible();
  });

  test("kitchen enquiry submits", async ({ page }) => {
    await page.goto("/kitchen");
    const intro = page.getByRole("dialog", { name: /the morrow coffee ritual/i });
    if (await intro.isVisible().catch(() => false)) {
      await page.keyboard.press("Escape");
    }

    await page.getByLabel(/Your name/i).fill("Ada");
    await page.getByLabel("Email", { exact: true }).fill("ada@example.com");
    await page
      .getByLabel(/Tell us about it/i)
      .fill("A launch party for 40 people next month, coffee bar plus small plates.");
    await page.getByRole("button", { name: /Send kitchen request/i }).click();

    await expect(page.getByText(/Your kitchen request has been captured/i)).toBeVisible();
  });
});
