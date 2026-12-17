import { prisma } from "../src/lib/prisma";

async function main() {
  const products = await prisma.product.findMany({
    select: { slug: true },
    orderBy: { slug: "asc" },
  });

  for (const product of products) {
    await prisma.product.update({
      where: { slug: product.slug },
      data: { imageUrl: `/images/${product.slug}.jpg` },
    });
    console.log(`${product.slug}.jpg`);
  }
}

main().finally(() => prisma.$disconnect());
