// Demo providers only. The names, phones and prices are placeholders, not real businesses or prices.
const { PrismaClient } = require('@prisma/client');
const data = require('./seed-data.json');
const content = require('./seed-content.json');

const prisma = new PrismaClient();

async function main() {
  // Demo data must never reach real users.
  const appEnv = process.env.APP_ENV || (process.env.NODE_ENV === 'production' ? 'production' : 'development');
  if (appEnv !== 'development' && appEnv !== 'staging') throw new Error('The demo seed must not run in production');
  for (const { services, ...provider } of [...data, ...content.trainers]) {
    await prisma.provider.upsert({
      where: { phone: provider.phone },
      update: {},
      create: { ...provider, isApproved: true, services: { create: services } },
    });
  }
  for (const park of content.parks) {
    if (!(await prisma.park.findFirst({ where: { name: park.name } }))) await prisma.park.create({ data: park });
  }
  for (const article of content.articles) {
    if (!(await prisma.article.findFirst({ where: { title: article.title } }))) await prisma.article.create({ data: article });
  }
  for (const { clinic, name } of content.doctors) {
    const provider = await prisma.provider.findFirst({ where: { name: clinic, type: 'CLINIC' } });
    if (provider && !(await prisma.doctor.findFirst({ where: { providerId: provider.id, name } }))) {
      await prisma.doctor.create({ data: { providerId: provider.id, name } });
    }
  }
  console.log('Seeded demo data');
}

main().finally(() => prisma.$disconnect());
