import assert from "node:assert/strict";
import { siteOrigin, indexablePaths } from "../lib/seo.ts";

const target = process.argv[2] || siteOrigin;
const ua = "Googlebot";
const fetchPage = async path => {
  const response = await fetch(new URL(path, target), { headers: { "User-Agent": ua }, redirect: "manual" });
  return { response, html: await response.text() };
};
const attrs = (html, tag) => [...html.matchAll(new RegExp("<" + tag + "\\b[^>]*>", "gi"))]
  .map(([element]) => Object.fromEntries([...element.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])));
const getMeta = (html, name) => attrs(html, "meta").find(a => a.name === name || a.property === name)?.content;
const canonical = html => attrs(html, "link").find(a => a.rel === "canonical")?.href;

const { response: robotsResponse, html: robots } = await fetchPage("/robots.txt");
assert.equal(robotsResponse.status, 200);
assert.match(robots, /^User-Agent: \*/im);
assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/im);
assert.ok(robots.includes(new URL("/sitemap.xml", siteOrigin).href));

const { response: sitemapResponse, html: sitemap } = await fetchPage("/sitemap.xml");
assert.equal(sitemapResponse.status, 200);
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), indexablePaths.map(path => new URL(path, siteOrigin).href));

for (const path of [...indexablePaths, "/portada"]) {
  const { response, html } = await fetchPage(path);
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/i, path);
  assert.doesNotMatch(getMeta(html, "robots") || "", /noindex/i, path);
  assert.equal(new URL(canonical(html)).href, new URL(path === "/portada" ? "/" : path, siteOrigin).href);
  assert.match(html, /<title>[^<]*PAESSED[^<]*<\/title>/i);
  assert.ok(getMeta(html, "description")?.length > 50, path);
  assert.ok(getMeta(html, "og:image"), path);
  assert.equal((html.match(/<h1\b/gi) || []).length, 1, path);
  for (const img of attrs(html, "img")) assert.ok("alt" in img, path + " missing image alt");
  if (path.startsWith("/paes/")) {
    assert.ok(html.includes("Todo esto y mucho más, gratis en PAESSED"), path + " missing study CTA");
    assert.ok(attrs(html, "a").some(a => a.href === "/registro"), path + " missing signup link");
    assert.ok(attrs(html, "a").some(a => a.href === "https://github.com/sebinsebon/paessed.cl"), path + " missing repository link");
    for (const dest of ["/paes/ejercicios-m1", "/paes/formulario-m1", "/paes/ensayos-m1"]) {
      assert.ok(attrs(html, "a").some(a => a.href === dest), path + " missing resource navigation");
    }
    if (path.startsWith("/paes/m1/") || ["/paes/formulario-m1", "/paes/ejercicios-m1", "/paes/ensayos-m1"].includes(path)) {
      assert.match(html, /class="katex"/, path + " missing server-rendered formulas");
      assert.doesNotMatch(html, /class="katex-error"/, path + " math rendering error");
    }
  }
  if (path === "/") {
    const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.equal(JSON.parse(schema[1])["@type"], "WebSite");
    assert.ok(attrs(html, "a").some(a => a.href === "/novedades"), "missing link to novedades");
  }
  console.log("PASS", path);
}

for (const path of ["/login", "/registro", "/privacidad", "/terminos", "/reportar", "/auth/recover"]) {
  const { response, html } = await fetchPage(path);
  assert.equal(response.status, 200, path);
  assert.match(getMeta(html, "robots") || "", /noindex/i, path);
  console.log("PASS excluded:", path);
}
const { response: dashboard } = await fetchPage("/app/inicio");
assert.ok([301, 302, 303, 307, 308].includes(dashboard.status), "dashboard must redirect anonymous users");
assert.match(dashboard.headers.get("location") || "", /\/login/);
const { response: verification, html: verificationHtml } = await fetchPage("/google4783bf2a2760bc5e.html");
assert.equal(verification.status, 200);
assert.equal(verificationHtml.trim(), "google-site-verification: google4783bf2a2760bc5e.html");
console.log("PASS robots, sitemap, anonymous dashboard redirect, verification file");
