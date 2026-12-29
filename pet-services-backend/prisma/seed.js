// Demo providers only. The names, phones and prices are placeholders, not real businesses or prices.
const { PrismaClient } = require('@prisma/client');
const data = require('./seed-data.json');

const prisma = new PrismaClient();

async function main() {
  for (const { services, ...provider } of data) {
    await prisma.provider.upsert({
      where: { phone: provider.phone },
      update: {},
      create: { ...provider, isApproved: true, services: { create: services } },
    });
  }
  console.log(`Seeded ${data.length} demo providers`);
}

main().finally(() => prisma.$disconnect());
