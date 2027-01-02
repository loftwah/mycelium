// Use a new disposable trial account with a fresh browser context.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const fonts = new Map([
  [1, "Virgil"],
  [3, "Cascadia"],
  [5, "Excalifont"],
  [6, "Nunito"],
  [7, "Lilita"],
  [8, "ComicShanns"],
  [9, "Liberation"],
]);
const source = require("../input/input.json").files;
const hash = (b) => createHash("sha256").update(b).digest("hex");

module.exports = async function checkFonts({
  page,
  frame,
  output,
  offline = true,
}) {
  assert.equal(new URL(frame.url()).hostname, "127.0.0.1");
  assert.equal(new URL(frame.url()).origin, new URL(page.url()).origin);
  fs.mkdirSync(output);
  const scene = JSON.parse(
    fs.readFileSync(
      path.join(__dirname, "../examples/architecture-bound.excalidraw"),
    ),
  );
  const labels = scene.elements.filter((e) => e.type === "text");
  assert(labels.length >= fonts.size);
  [...fonts.keys()].forEach((id, i) => {
    labels[i].fontFamily = id;
  });
  const name = "Draft";
  labels[0].text = labels[0].originalText = name;
  await frame.waitForFunction(() => !!window.ldraw);
  const starter = await frame.evaluate(
    async () => (await window.ldraw.readScene()).scene,
  );
  assert.equal(
    starter.elements.length,
    34,
    "Use a new account with the Creator journey starter",
  );
  assert(starter.elements.some((e) => e.text === "Creator journey"));
  assert.deepEqual(starter.files, {});
  await page.screenshot({ path: path.join(output, "starter.png") });
  const failed = [];
  const failure = (req) => {
    if (req.url().includes(".woff2"))
      failed.push(new URL(req.url()).pathname.split("/").pop());
  };
  page.on("requestfailed", failure);
  try {
    if (offline) await page.context().setOffline(true);
    const revision = await frame.evaluate(async () => {
      const current = await window.ldraw.readScene();
      if (current.scene.elements.length !== 34) throw Error("Starter changed");
      return current.revision;
    });
    await frame.evaluate(
      ({ scene, revision }) =>
        window.ldraw.replaceScene(scene, { expectedRevision: revision }),
      { scene, revision },
    );
    await assert.rejects(
      frame.evaluate(
        ({ scene, revision }) =>
          window.ldraw.replaceScene(scene, { expectedRevision: revision }),
        { scene, revision },
      ),
      /drawing changed/i,
    );
    const download = async (button, file) => {
      const confirmation = page.getByText("Save “" + file + "” from LDraw?", {
        exact: true,
      });
      const [dl] = await Promise.all([
        page.waitForEvent("download"),
        (async () => {
          await button.click();
          // The test shell sometimes asks before saving a generated fixture.
          if (
            await confirmation.waitFor({ timeout: 800 }).then(
              () => true,
              () => false,
            )
          )
            await page
              .getByRole("button", { name: "Save", exact: true })
              .click();
        })(),
      ]);
      const dest = path.join(output, file);
      await dl.saveAs(dest);
      return fs.readFileSync(dest);
    };
    const saved = JSON.parse(
      await download(
        frame.locator('[aria-keyshortcuts="Meta+S Control+S"]'),
        "drawing.excalidraw",
      ),
    );
    assert.deepEqual(saved.files, scene.files);
    const bindings = (s) =>
      s.elements
        .filter((e) => e.type === "arrow")
        .map(({ id, startBinding, endBinding }) => [
          id,
          startBinding,
          endBinding,
        ]);
    assert.deepEqual(bindings(saved), bindings(scene));
    const text = (s) =>
      s.elements
        .filter((e) => e.type === "text")
        .map(({ id, text, fontFamily }) => [id, text, fontFamily]);
    assert.deepEqual(text(saved), text(scene));
    const click = (name) => frame.getByRole("button", { name, exact: true });
    for (const kind of ["PNG", "SVG"]) {
      await click("Export " + kind).click();
      const bytes = await download(
        click("Download " + kind),
        "drawing." + kind.toLowerCase(),
      );
      await click("Close export preview").click();
      if (kind === "PNG") {
        assert.equal(bytes.subarray(1, 4).toString(), "PNG");
        assert(bytes.readUInt32BE(16) > 100 && bytes.readUInt32BE(20) > 100);
      } else {
        const families = [
          ...bytes.toString().matchAll(/font-family:\s*([^;]+)/g),
        ].map((m) => m[1].replace(/["\s]/g, "").replace(/Sans$|One$/, ""));
        const hashes = new Set(
          [
            ...bytes
              .toString()
              .matchAll(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/g),
          ].map((m) => hash(Buffer.from(m[1], "base64"))),
        );
        assert(
          hashes.size >= fonts.size,
          "Expected all seven embedded font families",
        );
        for (const family of fonts.values()) {
          const prefix =
            "projects/ldraw/bundle/excalidraw-assets/fonts/" + family + "/";
          assert(
            families.includes(family),
            family + " has no SVG font declaration",
          );
          // The standalone editor subsets fonts while connected. An offline
          // installation embeds the audited files, with no worker round trip.
          if (offline)
            assert(
              Object.entries(source).some(
                ([file, digest]) =>
                  file.startsWith(prefix) && hashes.has(digest),
              ),
              family + " missing from exported SVG",
            );
        }
      }
    }
    assert.deepEqual(failed, []);
    await page.screenshot({ path: path.join(output, "editor.png") });
  } finally {
    page.off("requestfailed", failure);
    if (offline) await page.context().setOffline(false);
  }
};

// Use the same browser build and viewport for both runs.
module.exports.compare = (reference, installed) => {
  const editable = (root) => {
    const doc = JSON.parse(
      fs.readFileSync(path.join(root, "drawing.excalidraw")),
    );
    delete doc.source;
    assert.equal(doc.elements.length, 45);
    return doc;
  };
  assert.deepEqual(editable(installed), editable(reference));
  const png = (root) => hash(fs.readFileSync(path.join(root, "drawing.png")));
  assert.equal(png(installed), png(reference), "Rendered PNG changed");
};
