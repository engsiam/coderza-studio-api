/**
 * Production seed for PostgreSQL: `npm run prisma:seed`
 * (requires DATABASE_URL and `npx prisma migrate dev` first).
 * The demo accounts match the in-memory seed in src/store/seed.ts.
 */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const users = [
    { name: 'Ayesha Rahman', email: 'admin@coderza.demo', password: 'Admin@123', role: 'admin' as const, title: 'Studio Director' },
    { name: 'Tanvir Hasan', email: 'manager@coderza.demo', password: 'Manager@123', role: 'manager' as const, title: 'Delivery Manager' },
    { name: 'Nusrat Jahan', email: 'member@coderza.demo', password: 'Member@123', role: 'member' as const, title: 'Senior Product Designer' },
    { name: 'Sarah Mitchell', email: 'client@coderza.demo', password: 'Client@123', role: 'client' as const, title: 'Client — Northwind Retail' },
  ];
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name, email: u.email, role: u.role, title: u.title,
        passwordHash: bcrypt.hashSync(u.password, 10),
      },
    });
  }
  await prisma.client.upsert({
    where: { email: 'sarah@northwind.example' },
    update: {},
    create: {
      name: 'Sarah Mitchell', company: 'Northwind Retail',
      email: 'sarah@northwind.example', industry: 'E-commerce', status: 'active',
    },
  });
  console.log('Seed complete: 4 demo users + 1 client');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
