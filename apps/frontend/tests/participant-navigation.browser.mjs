import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright-core";
import { createServer } from "vite";

test("participants can browse empty and published albums without entering organizer flows", async (t) => {
  const server = await createServer({ server: { host: "127.0.0.1", port: 0, hmr: false } });
  await server.listen();
  t.after(() => server.close());
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  const port = server.httpServer.address().port;
  const hub = `http://127.0.0.1:${port}`;
  const client = `http://anyclub.localhost:${port}`;
  const tenant = {
    name: "AnyClub", slug: "anyclub", theme_key: "anyclub", branding: {},
    hub_url: hub, url: client, published_event_count: 0, recent_events: [],
  };
  const event = { id: "evt", slug: "corrida", name: "Corrida", index_status: "ready", photo_count: 12 };
  const privateRequests = [];
  let hubClientRequests = 0;
  let events = [];
  let requestFailed = false;
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/hub/clients")) {
      hubClientRequests += 1;
      return route.fulfill({ json: { clients: [tenant] } });
    }
    if (path.endsWith("/tenant/context")) return route.fulfill({ json: tenant });
    if (path.endsWith("/public/events")) {
      if (requestFailed) return route.fulfill({ status: 503, json: {} });
      return route.fulfill({ json: { events } });
    }
    privateRequests.push(path);
    return route.fulfill({ status: 401, json: {} });
  });
  const assertPublic = async () => {
    const paths = await page.locator("a[href]").evaluateAll((links) => links.map((link) => link.pathname));
    assert.deepEqual(paths.filter((path) => /^\/(painel|manage|admin|cadastro|auth)(\/|$)/.test(path)), []);
    assert.equal(await page.locator('input[type="password"]').count(), 0);
    assert.deepEqual(privateRequests, []);
  };
  const visit = (url) => page.goto(url, { waitUntil: "domcontentloaded" });
  await visit(hub + "/");
  const headerNav = page.getByRole("navigation", { name: "Navegação principal" });
  await headerNav.getByRole("link", { name: "Buscar minhas fotos" }).waitFor();
  assert.deepEqual(
    await headerNav.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ["#como-funciona", "#para-organizadores", "/app"],
  );
  assert.equal(await page.locator("#como-funciona, #para-organizadores").count(), 2);
  assert.deepEqual(
    await page.locator(".eu-quick-row a").evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ["/app?categoria=festas", "/app?categoria=esportes", "/app?categoria=comunidades", "/app?categoria=corporativo", "/app"],
  );
  assert.equal(await page.getByText(tenant.name).count(), 0);
  assert.equal(await page.getByRole("definition").filter({ hasText: "+10.000" }).count(), 1);
  await assertPublic();
  assert.equal(hubClientRequests, 0);
  await page.getByRole("link", { name: "Esportes", exact: true }).click();
  await page.waitForURL(hub + "/app?categoria=esportes");
  const selectedCategory = page.locator('[aria-selected="true"]');
  await selectedCategory.waitFor({ state: "attached" });
  assert.match(await selectedCategory.textContent(), /Esportes/);
  await visit(hub + "/app");
  const card = page.getByRole("link").filter({ has: page.getByRole("heading", { name: tenant.name }) });
  await card.waitFor();
  assert.match(await card.innerText(), /Sem álbuns disponíveis/);
  await assertPublic();
  await card.click();
  const explore = page.getByRole("link", { name: "Explorar outros eventos" });
  await explore.waitFor();
  assert.equal(await page.locator('input[type="file"]').count(), 0);
  assert.equal(await page.locator('a[href*="instagram.com"]').count(), 0);
  await assertPublic();
  await explore.click();
  await card.waitFor();
  assert.equal(page.url(), hub + "/app");
  await visit(client + "/eventos/indisponivel");
  await page.getByText("Este evento não está disponível.").waitFor();
  await assertPublic();
  requestFailed = true;
  await visit(client);
  await page.getByRole("button", { name: "Tentar novamente" }).waitFor();
  await assertPublic();
  requestFailed = false;
  events = [event];
  await visit(client + "/eventos/corrida");
  await page.getByRole("button", { name: "Buscar fotos" }).waitFor();
  await assertPublic();
  await visit(client + "/painel");
  await page.getByRole("button", { name: "Entrar com e-mail e senha" }).waitFor();
  assert.ok(privateRequests.includes("/api/v1/session"));
});
