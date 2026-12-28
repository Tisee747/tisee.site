import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page, browserName, baseURL }) => {
  // WebKit upgrades even localhost subresources to TLS. The local Next test
  // server only speaks HTTP. Keep all other CSP directives, including game hashes.
  if (browserName === "webkit" && baseURL?.startsWith("http://127.0.0.1:")) {
    const isLocalPage = (url: URL) =>
      url.origin === baseURL && ["/", "/projects", "/play"].includes(url.pathname);
    await page.route(isLocalPage, async (route) => {
      const response = await route.fetch();
      const headers = response.headers();
      headers["content-security-policy"] = headers["content-security-policy"].replace(
        "; upgrade-insecure-requests",
        "",
      );
      await route.fulfill({ response, headers });
    });
  }
  // Keep the tests independent of the external font and sound CDN.
  await page.route("https://prod-data.sekai.chat/**", (route) => route.abort());
});

async function launch(page: Page, title: string) {
  await page.goto("/play");
  await page.getByRole("tab", { name: `Select ${title}` }).tap();
  await page.getByRole("button", { name: `Start ${title}` }).tap();
  const frame = page.frameLocator("iframe");
  await expect(frame.locator("body")).toBeVisible();
  return frame;
}

test("dragging the cover changes games without starting one", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/play");
  const cover = page.getByRole("button", { name: "Start WOBBLE HOP!" });
  await cover.hover();
  const box = await cover.boundingBox();
  if (!box) throw new Error("Missing cover");
  await page.mouse.down();
  await page.mouse.move(box.x + 30, box.y + box.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Start TOMATO TWINS!" })).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("fullscreen and rotation preserve the game until Restart", async ({ page }) => {
  // Exercise the CSS fallback used by browsers without native fullscreen.
  await page.addInitScript(() => {
    Object.defineProperty(Element.prototype, "requestFullscreen", { value: undefined });
  });
  const game = await launch(page, "TOMATO TWINS!");
  const start = game.locator("#begin");
  await start.tap();
  await expect(start).toBeHidden();
  const original = await (await page.locator("iframe").elementHandle()).contentFrame();
  expect(original).toBeTruthy();
  await page.getByRole("button", { name: "Enter fullscreen" }).tap();
  await page.setViewportSize({ width: 667, height: 375 });
  await page.getByRole("button", { name: "Exit fullscreen" }).tap();
  await expect(game.locator("#menu")).toBeVisible();
  await expect(start).toBeHidden();
  expect(original?.isDetached()).toBe(false);
  await page.getByRole("button", { name: "Restart game" }).tap();
  await expect(start).toBeVisible();
  expect(original?.isDetached()).toBe(true);
});

test("About stays reachable on a short landscape screen", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto("/play");
  const about = page.getByRole("button", { name: "About", exact: true });
  await about.tap();
  const dialog = page.getByRole("dialog");
  const close = dialog.getByRole("button", { name: "Close about dialog" });
  await expect(close).toBeInViewport({ ratio: 1 });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  const start = dialog.getByRole("button", { name: "Start Game" });
  await expect(start).toBeFocused();
  await expect(start).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(about).toBeFocused();
});

test("mute works when storage writes are blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
  });
  await page.goto("/play");
  const mute = page.getByRole("button", { name: "Mute arcade music", exact: true });
  await mute.tap();
  await page.getByRole("button", { name: "Unmute arcade music" }).tap();
  await expect(mute).toBeVisible();
});

test("Cartpocalypse draws and accepts steering without roundRect", async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(CanvasRenderingContext2D.prototype, "roundRect");
  });
  const game = await launch(page, "CARTPOCALYPSE!");
  const canvas = game.locator("canvas");
  await canvas.tap();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("Missing game canvas");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const frame = await (await page.locator("iframe").elementHandle()).contentFrame();
  await expect.poll(() => frame?.evaluate("mode === 'play' && steered && t > 0")).toBe(true);
});

test("Wobble Hop starts or explains missing WebGL 2", async ({ page }) => {
  const hasWebGL = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
  const game = await launch(page, "WOBBLE HOP!");
  if (hasWebGL) {
    await game.locator("#play").tap();
    await expect(game.locator("#hud")).toBeVisible();
    await game.locator("#pause").tap();
    await expect(game.locator("#resume")).toBeVisible();
  } else {
    await expect(game.getByRole("alert")).toContainText("WebGL 2");
    await expect(game.locator("#play")).toBeHidden();
  }
});

test("leaving the Arcade restores the portfolio navigation and guide", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Dismiss guide message")).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 2500, behavior: "instant" }));
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  await expect(nav).not.toBeInViewport();
  await page.getByRole("button", { name: /Click Bit/ }).tap();
  await page.getByRole("button", { name: /Back to tisee.site/ }).tap();
  await expect(nav).toBeInViewport();
  await expect(page.getByLabel("Dismiss guide message")).toBeVisible();
});

test("archive honors category links and resets the filter", async ({ page }) => {
  await page.goto("/projects?category=AI%2FML&lang=id");
  await expect(page.getByRole("button", { name: "AI/ML" })).toHaveAttribute("aria-pressed", "true");
  const titles = page.locator("main h2");
  const filteredCount = await titles.count();
  expect(filteredCount).toBeGreaterThan(0);
  await page.getByRole("button", { name: "All", exact: true }).tap();
  await expect(page).toHaveURL("/projects?lang=id");
  await expect.poll(() => titles.count()).toBeGreaterThan(filteredCount);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the portfolio and archive remain readable", async ({ page }) => {
    for (const path of ["/", "/projects"]) {
      await page.goto(path);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("main [data-fade-in]").first()).toHaveCSS("opacity", "1");
    }
    await expect(page.locator("main h2").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Repository" }).first()).toBeVisible();
  });
});
