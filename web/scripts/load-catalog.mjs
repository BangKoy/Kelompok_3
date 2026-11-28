import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const dbUrl = new URL(process.env.DATABASE_URL);
const base = new URL(process.env.ADMIN_TEST_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1'].includes(base.hostname) && ['localhost', '127.0.0.1'].includes(dbUrl.hostname) && dbUrl.pathname.endsWith('_test'), 'Gunakan server lokal dan database khusus *_test.');
const db = new PrismaClient();
const prefix = `uat-${randomUUID()}-`;
try {
  const count = await db.product.count({ where: { deletedAt: null } });
  const rows = Array.from({ length: Math.max(0, 500 - count) }, (_, i) => ({
    id: prefix + i, nama: `Produk UAT ${i}`, deskripsi: 'Fixture uji beban', harga: 25000, stok: 10,
    imageUrl: '/images/products/sample-nugget.jpg',
  }));
  if (rows.length) await db.product.createMany({ data: rows });
  for (const path of ['/api/products', '/']) {
    const sample = async () => {
      const start = performance.now();
      const res = await fetch(new URL(path, base));
      assert.equal(res.status, 200);
      if (path === '/api/products') assert.ok((await res.json()).meta.total >= 500);
      else assert.ok((await res.text()).includes('FrostBite'));
      return performance.now() - start;
    };
    await sample();
    const times = (await Promise.all(Array.from({ length: 50 }, sample))).sort((a,b) => a-b);
    console.log(`${path}: 50 serentak, p95 ${Math.ceil(times[47])} ms, maksimum ${Math.ceil(times[49])} ms`);
    assert.ok(times[49] < 2000, 'Respons katalog melampaui 2 detik');
  }
} finally {
  await db.product.deleteMany({ where: { id: { startsWith: prefix } } });
  await db.$disconnect();
}
