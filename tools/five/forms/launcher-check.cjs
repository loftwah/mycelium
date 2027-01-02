// Run on a disposable install. Intercept site navigation before leaving loopback.
const assert = require("node:assert/strict");
const path = require("node:path");

module.exports = async function checkLauncher({ page, frame, fixtureDirectory, output, touch }) {
  const documentURL = frame.url();
  const origin = new URL(documentURL).origin;
  assert.equal(new URL(documentURL).hostname, "127.0.0.1");
  const local = (s) => frame.locator(s);
  const menu = local("#app-navigation");
  const search = menu.locator('input[type="search"]');
  const act = async (el) => touch ? el.tap() : el.click();
  const opened = [];
  const block = async (route) => {
    const request = route.request();
    if (new URL(request.url()).origin === origin) return route.continue();
    opened.push([request.method(), request.url(), request.headers().referer, request.postData()]);
    return route.abort();
  };
  const open = async () => {
    if (!(await local("[data-open-apps]").isVisible())) await act(local("#more-actions"));
    await act(local("[data-open-apps]"));
    await menu.waitFor({ state: "visible", timeout: 3000 });
    assert(await menu.evaluate((el) => el.scrollWidth <= el.clientWidth));
  };
  await page.context().route("https://**/*", block);
  try {
    await local("#pdf-file").setInputFiles(path.join(fixtureDirectory, "paperwork-lab-interactive-mixed.pdf"));
    const field = local('[data-field="full_name"]');
    await field.fill("River Example");
    await field.press("Tab");
    await open();
    assert.equal(await menu.locator('[data-scope="apps"]').getAttribute("aria-pressed"), "true");
    for (const [query, href] of [
      ["Play", "https://composer.loftwah.com/play"],
      ["Spin", "https://spin.loftwah.com/"],
      ["Top Nine", "https://composer.loftwah.com/top-nine"],
      ["Media Studio", "https://composer.loftwah.com/media-studio"],
    ]) {
      await search.fill(query);
      assert.equal(await menu.locator('[data-destination]:visible a[href="' + href + '"]').count(), 1);
    }
    await act(menu.locator('[data-scope="all"]'));
    await search.fill("LDraw");
    const rows = menu.locator("[data-destination]:visible");
    assert.deepEqual(await rows.locator("a").evaluateAll((links) => links.map((a) => a.href).sort()), [
      "https://ldraw.loftwah.com/", "https://ldraw.loftwah.com/#examples", "https://ldraw.loftwah.com/guide/",
    ]);
    await menu.locator("img:visible").evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
    await menu.locator("[data-close-apps]").focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await rows.first().getAttribute("data-active"), "true");
    await page.keyboard.press("l");
    assert(await search.evaluate((el) => el === document.activeElement));
    await search.fill("LDraw");
    await page.screenshot({ path: output });
    await page.keyboard.press("Escape");
    await menu.waitFor({ state: "hidden" });
    await frame.waitForFunction(() => document.activeElement.matches("[data-open-apps], #more-actions"));
    await page.keyboard.press("Control+k");
    await menu.waitFor({ state: "visible", timeout: 3000 });
    await search.fill("SP-16");
    const link = menu.getByRole("link", { name: /Play SP-16/ });
    const href = await link.getAttribute("href");
    assert.equal(new URL(href).origin, "https://spin.loftwah.com");
    assert.equal(await link.getAttribute("target"), "_blank");
    assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
    const request = page.context().waitForEvent("request", (req) => req.url() === href.split("#")[0]);
    await Promise.all([request, act(link)]);
    await menu.waitFor({ state: "hidden" });
    assert.equal(frame.url(), documentURL);
    assert.equal(await field.inputValue(), "River Example");
    assert.deepEqual(opened, [["GET", href.split("#")[0], undefined, null]]);
  } finally {
    await page.context().unroute("https://**/*", block);
  }
};
