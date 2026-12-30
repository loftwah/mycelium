import { shareLaunch } from "./share-launch.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
const id = "app_fixture";
const nav = "?app=app_fixture&intent=navigate";
function context(query, path = "/apps/tourtois/") {
  const state = { marker: "keep" };
  const changes = [];
  const location = new URL("https://example.invalid" + path + query);
  const history = {
    state,
    replaceState(s, title, address) {
      assert.equal(s, state);
      assert.equal(title, "");
      changes.push(address);
      location.href = address;
    },
  };
  return { take: shareLaunch(id, { location, history }), changes, location };
}
for (const [key, value] of [
  ["artwork", "it-kept-working"],
  ["board", "four,three,two,one"],
  ["board", "alpha,beta"],
]) {
  test(key + " " + value + " once", async () => {
    const { take, changes, location } = context(
      nav + "&" + key + "=" + encodeURIComponent(value) + "&mode=window#anchor",
    );
    assert.deepEqual(await Promise.all([take(), take()]), [
      { appId: id, intent: { kind: "navigate", params: [{ key, value }] } },
      null,
    ]);
    assert.deepEqual(changes, [
      "https://example.invalid/apps/tourtois/?mode=window#anchor",
    ]);
    assert.equal(await context(location.search).take(), null);
  });
}
for (const query of [
  "",
  "?mode=test",
  "?app=app_fixture&intent=compose&text=test",
  nav,
  nav + "&artwork=",
  nav + "&artwork=one&app=app_fixture",
  nav + "&artwork=a&board=b,c",
  nav + "&artwork=a&intent=navigate",
  nav + "&artwork=a&extra=b",
  nav + "&board=a",
  nav + "&board=a,a",
  nav + "&board=a,b,c,d,e",
  nav + "&artwork=https%3A%2F%2Fexample.net",
  nav + "&artwork=a%0Ab",
  nav + "&artwork=" + "x".repeat(129),
  nav + "&artwork=a&mode=x&mode=y",
  nav.replace("fixture", "other") + "&artwork=one",
]) {
  test("ignore " + query.slice(0, 70), async () => {
    const { take, changes } = context(query);
    assert.equal(await take(), null);
    assert.deepEqual(changes, []);
  });
}
test("only the desktop can consume the link", async () => {
  const { take, changes } = context(nav + "&artwork=a", "/apps/other/");
  assert.equal(await take(), null);
  assert.deepEqual(changes, []);
});

import { afterResponse } from "./return-path.ts";
const desktop = "/apps/tourtois/",
  login = "/login",
  domain = "https://example.invalid",
  query = nav + "&artwork=it-kept-working";
for (const [method, path, status, target, next] of [
  ["GET", desktop, 302, login, login],
  ["POST", login, 303, "/", desktop],
]) {
  test(method + " carries a validated selection to a fixed destination", () => {
    const response = new Response(null, {
      status,
      headers: { location: target, "x-check": "keep" },
    });
    const result = afterResponse(id, method, domain + path + query, response);
    assert.equal(result.headers.get("location"), next + query);
    assert.equal(result.status, status);
    assert.equal(result.headers.get("x-check"), "keep");
    assert.equal(result.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("location"), target);
  });
  test(
    method + " leaves unrelated routes, selections and responses alone",
    () => {
      for (const [route, params, code, location, verb] of [
        ["/other", query, status, target, method],
        [path, "", status, target, method],
        [path, query.replace(id, "app_other"), status, target, method],
        [path, query + "&next=https://example.invalid", status, target, method],
        [path, query + "&artwork=b", status, target, method],
        [path, query, 307, target, method],
        [path, query, status, "/other", method],
        [path, query, status, target, "HEAD"],
      ]) {
        const response = new Response(null, {
          status: code,
          headers: { location },
        });
        assert.equal(
          afterResponse(id, verb, domain + route + params, response),
          response,
        );
      }
    },
  );
}
