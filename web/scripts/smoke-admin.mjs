import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = process.env.ADMIN_TEST_URL ?? "http://localhost:3000";
const adminCredentials = {
  email: process.env.ADMIN_SEED_EMAIL ?? "admin@frostbite.local",
  password: process.env.ADMIN_SEED_PASSWORD ?? "admin12345",
};
const name = `Smoke ${randomUUID()}`;
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+lrWQAAAAASUVORK5CYII=", "base64");

async function request(path, { method = "GET", cookie, body, status = 200, code } = {}) {
  const headers = new Headers(cookie ? { Cookie: cookie } : {});
  if (body !== undefined && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(body);
  }
  const res = await fetch(new URL(`/api${path}`, base), { method, headers, body });
  const text = await res.text();
  assert.equal(res.status, status, `${method} ${path}: ${text.slice(0, 300)}`);
  assert.ok(!text.includes('"passwordHash"'), `Hash bocor di ${path}`);
  const json = JSON.parse(text);
  assert.equal(json.success, status < 400);
  if (code) assert.equal(json.error.code, code);
  const setCookie = res.headers.get("set-cookie");
  return { ...json, cookie: setCookie?.split(";")[0], setCookie };
}

function productForm(stok, image = new Blob([png], { type: "image/png" }), suffix = "") {
  const form = new FormData();
  form.set("nama", name + suffix);
  form.set("harga", "25000");
  form.set("stok", String(stok));
  form.set("image", image, "sample.png");
  return form;
}

const admin = (path, options) => request(`/admin${path}`, { cookie: login.cookie, ...options });
await request("/admin/dashboard", { status: 401, code: "UNAUTHORIZED" });
const login = await request("/auth/login", { method: "POST", body: adminCredentials });
assert.equal(login.data.redirectTo, "/admin");
assert.match(login.setCookie, /HttpOnly/i);
assert.equal((await request("/auth/me", { cookie: login.cookie })).data.user.role, "ADMIN");

const email = `smoke-${randomUUID()}@example.com`;
const customer = await request("/auth/register", {
  method: "POST", status: 201, body: { nama: name, email, password: randomUUID() },
});
for (const [path, method] of [
  ["/dashboard", "GET"], ["/products", "GET"], ["/products", "POST"],
  ["/products/none", "PATCH"], ["/products/none", "DELETE"], ["/orders", "GET"],
  ["/orders/none", "GET"], ["/orders/none/status", "PATCH"], ["/customers", "GET"],
]) {
  await admin(path, { method, cookie: customer.cookie, status: 403, code: "FORBIDDEN" });
}

await admin("/dashboard?recentLimit=11", { status: 400, code: "VALIDATION_ERROR" });
await admin("/products?limit=101", { status: 400, code: "VALIDATION_ERROR" });
await admin("/products", { method: "POST", body: productForm(-1), status: 400, code: "VALIDATION_ERROR" });
await admin("/products", { method: "POST", body: productForm(1, new Blob([Buffer.alloc(2 * 1024 * 1024 + 1)], { type: "image/png" })), status: 413, code: "FILE_TOO_LARGE" });
await admin("/products", { method: "POST", body: productForm(1, new Blob(["not a PNG"], { type: "image/png" })), status: 415, code: "INVALID_FILE_TYPE" });

const { data: product } = await admin("/products", { method: "POST", body: productForm(0), status: 201 });
assert.equal(product.deskripsi, "");
assert.equal(product.tersedia, false);
assert.match(product.imageUrl, /^\/uploads\/products\/[a-f0-9-]{36}\.png$/);
assert.equal((await admin(`/products?q=${encodeURIComponent(name)}&limit=1`)).data[0].id, product.id);
const productPath = `/products/${product.id}`;
const restocked = await admin(productPath, { method: "PATCH", body: { stok: 4 } });
assert.equal(restocked.data.imageUrl, product.imageUrl);
const replaceImage = new FormData();
replaceImage.set("image", new Blob([png], { type: "image/png" }), "new.png");
const replaced = await admin(productPath, { method: "PATCH", body: replaceImage });
assert.notEqual(replaced.data.imageUrl, product.imageUrl);

const before = (await admin("/dashboard")).data;
// Five concurrent adds against stock 4 must fill one row and reject only the excess.
const adds = await Promise.all(Array.from({ length: 5 }, () => fetch(new URL('/api/cart/items', base), {
  method: 'POST', headers: { Cookie: customer.cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: product.id }),
})));
assert.deepEqual(adds.map(r => r.status).sort(), [200, 200, 200, 201, 409]);
const filled = (await request('/cart', { cookie: customer.cookie })).data;
assert.equal(filled.totalItems, 1);
assert.equal(filled.totalQty, 4);
await request(`/cart/items/${filled.items[0].id}`, { method: 'DELETE', cookie: customer.cookie });
const cart = (productId) => request("/cart/items", {
  method: "POST", cookie: customer.cookie, body: { productId }, status: 201,
});
await cart(product.id);
const checkoutStart = performance.now();
const { data: order } = await request("/orders", {
  method: "POST", cookie: customer.cookie, status: 201,
  body: { alamat: { namaPenerima: name, alamatLengkap: "Alamat khusus pengujian", telepon: "081234567890" } },
});
const checkoutMs = Math.ceil(performance.now() - checkoutStart);
console.log(`Checkout: ${checkoutMs} ms`);
assert.ok(checkoutMs < 3000, 'Checkout melampaui 3 detik pada database uji');
const pending = (await admin("/dashboard")).data;
assert.equal(pending.pesananPerStatus.PENDING, before.pesananPerStatus.PENDING + 1);
assert.equal(pending.totalNilaiSemuaPesanan, before.totalNilaiSemuaPesanan + order.total);
assert.equal(pending.totalPendapatan, before.totalPendapatan);
assert.equal(pending.pesananTerbaru[0].id, order.id);

const orderPath = `/orders/${order.id}`;
const result = await admin(`/orders?status=PENDING&q=${email}&page=1&limit=1`);
assert.equal(result.meta.total, 1);
assert.equal(result.data[0].id, order.id);
await admin(productPath, { method: "PATCH", body: { harga: 10000 } });
const detail = (await admin(orderPath)).data;
assert.equal(detail.items[0].hargaSatuan, 25000);
assert.equal(detail.total, order.total);

await cart(product.id);
const archived = await admin(productPath, { method: "DELETE" });
assert.equal(archived.data.deleteType, "SOFT_DELETE");
assert.ok(archived.data.deletedAt);
assert.equal((await request("/cart", { cookie: customer.cookie })).data.totalItems, 0);
assert.equal((await admin(`/products?q=${encodeURIComponent(name)}`)).meta.total, 0);
assert.equal((await admin(`/products?q=${encodeURIComponent(name)}&includeDeleted=true`)).data[0].id, product.id);
await admin(productPath, { method: "DELETE", status: 404, code: "NOT_FOUND" });
const unsold = await admin("/products", { method: "POST", body: productForm(1, undefined, " hard"), status: 201 });
await cart(unsold.data.id);
assert.equal((await admin(`/products/${unsold.data.id}`, { method: "DELETE" })).data.deleteType, "HARD_DELETE");
assert.equal((await request("/cart", { cookie: customer.cookie })).data.totalItems, 0);

const advance = (status, expected = 200) => admin(`${orderPath}/status`, {
  method: "PATCH", body: { status }, status: expected, code: expected === 422 ? "INVALID_STATUS_TRANSITION" : undefined,
});
const invalid = await advance("SELESAI", 422);
assert.deepEqual(invalid.error.details, { currentStatus: "PENDING", requestedStatus: "SELESAI", allowedNextStatus: "DIPROSES" });
let lastUpdated = detail.updatedAt;
for (const step of ["DIPROSES", "DIKIRIM", "SELESAI"]) {
  const updated = (await advance(step)).data;
  assert.equal(updated.status, step);
  assert.ok(new Date(updated.updatedAt) > new Date(lastUpdated));
  lastUpdated = updated.updatedAt;
}
await advance("DIPROSES", 422);
assert.equal((await admin(orderPath)).data.nextAllowedStatus, null);
assert.equal((await admin("/dashboard")).data.totalPendapatan, before.totalPendapatan + order.total);
assert.equal((await admin(`/customers?q=${email}`)).data[0].jumlahPesanan, 1);
assert.equal((await admin(`/customers?q=${adminCredentials.email}`)).meta.total, 0);
const logout = await request("/auth/logout", { method: "POST", cookie: login.cookie });
assert.match(logout.setCookie, /Max-Age=0/i);
await request("/auth/me", { cookie: logout.cookie, status: 401, code: "UNAUTHORIZED" });
console.log("Smoke test CMS Admin lulus.");
