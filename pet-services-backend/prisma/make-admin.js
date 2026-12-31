// Gives a phone number admin access:  npm run make-admin -- 09xxxxxxxxx
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const phone = process.argv[2];
  if (!/^09\d{9}$/.test(phone ?? '')) throw new Error('Write the phone number like this: npm run make-admin -- 09121234567');
  await prisma.user.upsert({ where: { phone }, create: { phone, name: 'مدیر', isAdmin: true }, update: { isAdmin: true } });
  console.log(`${phone} is now an admin. In the panel choose «ورود ادمین».`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
