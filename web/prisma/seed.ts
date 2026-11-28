import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const production = process.env.NODE_ENV === "production";
  const adminEmail = (process.env.ADMIN_SEED_EMAIL ?? "admin@frostbite.local")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "admin12345";
  if (production && (!process.env.ADMIN_SEED_EMAIL?.trim() || !adminPassword.trim() || adminPassword === "admin12345")) {
    throw new Error("Setel ADMIN_SEED_EMAIL dan ADMIN_SEED_PASSWORD yang unik di produksi");
  }

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      nama: "Regi Rianto Suyono",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
    create: {
      nama: "Regi Rianto Suyono",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  if (production) {
    console.log("Seed admin selesai.");
    return;
  }

  const customerPasswordHash = await bcrypt.hash("rahasia123", 10);
  await prisma.user.upsert({
    where: { email: "rani@mail.com" },
    update: {
      nama: "Rani",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
    create: {
      id: "USR-001",
      nama: "Rani",
      email: "rani@mail.com",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  const sampleProducts = [
    {
      id: "PRD-001",
      nama: "Chicken Nugget Crispy 500g",
      deskripsi:
        "Olahan daging dada ayam pilihan dengan balutan tepung bubble crumb super renyah. Tanpa bahan pengawet buatan, cocok untuk lauk praktis keluarga maupun camilan sore.",
      harga: 42000,
      stok: 18,
      imageUrl: "/images/products/sample-nugget.jpg",
    },
    {
      id: "PRD-002",
      nama: "Dimsum Ayam Udang (Isi 12)",
      deskripsi:
        "Dimsum kukus isi 12 dengan daging ayam dan udang segar, lengkap dengan saus chili oil spesial.",
      harga: 35000,
      stok: 5,
      imageUrl: "/images/products/sample-dimsum.jpg",
    },
    {
      id: "PRD-003",
      nama: "Keripik Pisang Cokelat Lumer",
      deskripsi:
        "Keripik pisang renyah berbalut cokelat premium lumer dalam kemasan praktis siap santap.",
      harga: 22000,
      stok: 24,
      imageUrl: "/images/products/sample-keripik.jpg",
    },
    {
      id: "PRD-004",
      nama: "Risoles Mayo Smoked Beef",
      deskripsi:
        "Risoles isi smoked beef, telur, dan saus mayonnaise creamy. Siap goreng kapan saja.",
      harga: 30000,
      stok: 0,
      imageUrl: "/images/products/sample-risoles.jpg",
    },
    {
      id: "PRD-005",
      nama: "Kentang Goreng Shoestring 500g",
      deskripsi:
        "Kentang goreng beku potongan shoestring renyah di luar dan lembut di dalam.",
      harga: 25000,
      stok: 12,
      imageUrl: "/images/products/sample-kentang.jpg",
    },
  ];

  for (const product of sampleProducts) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {
        nama: product.nama,
        deskripsi: product.deskripsi,
        harga: product.harga,
        stok: product.stok,
        imageUrl: product.imageUrl,
        deletedAt: null,
      },
      create: product,
    });
  }

  console.log("Seed FrostBite & Snack selesai.");
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
