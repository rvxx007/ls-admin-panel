import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const starterUsers = [
    { username: 'admin', name: 'Admin', role: 'admin', password: process.env.ADMIN_PASSWORD ?? 'Admin@123', email: 'luvantazsolutions@gmail.com' },
    { username: 'user1', name: 'User 1', role: 'user', password: process.env.USER1_PASSWORD ?? 'User1@123', email: '' },
    { username: 'user2', name: 'User 2', role: 'user', password: process.env.USER2_PASSWORD ?? 'User2@123', email: '' },
  ];

  for (const u of starterUsers) {
    const hash = await bcrypt.hash(u.password, 12);
    await prisma.user.upsert({
      where: { username: u.username },
      update: {},
      create: {
        username: u.username,
        name: u.name,
        role: u.role,
        active: true,
        email: u.email || null,
        passwordHash: hash,
      },
    });
  }

  console.log('Seeded starter users (admin, user1, user2).');
  console.log('Change starter passwords after first login in Team & Logins.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
