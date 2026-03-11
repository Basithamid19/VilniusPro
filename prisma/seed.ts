import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Create Admin
  await prisma.user.upsert({
    where: { email: 'admin@vilniuspro.lt' },
    update: {},
    create: {
      email: 'admin@vilniuspro.lt',
      name: 'Admin Vilnius',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  // 2. Create Categories
  const categories = [
    { name: 'Plumber', slug: 'plumber', icon: 'Droplets' },
    { name: 'Electrician', slug: 'electrician', icon: 'Zap' },
    { name: 'Handyman', slug: 'handyman', icon: 'Hammer' },
    { name: 'Cleaning', slug: 'cleaning', icon: 'Sparkles' },
    { name: 'Furniture Assembly', slug: 'furniture-assembly', icon: 'Box' },
    { name: 'Moving Help', slug: 'moving-help', icon: 'Truck' },
  ];

  for (const cat of categories) {
    await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  // 3. Create Customers
  const customers = [
    { email: 'jonas@example.lt', name: 'Jonas Jonaitis' },
    { email: 'asta@example.lt', name: 'Asta Astaitė' },
  ];

  for (const c of customers) {
    await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        name: c.name,
        password: hashedPassword,
        role: 'CUSTOMER',
        customerProfile: {
          create: {
            address: 'Gedimino pr. 1, Vilnius',
            phone: '+37060000000',
          },
        },
      },
    });
  }

  // 4. Create Providers
  const providers = [
    { email: 'marius@pro.lt', name: 'Marius Santechnikas', cat: 'plumber', bio: 'Professional plumber with 10 years experience.' },
    { email: 'tomas@pro.lt', name: 'Tomas Elektrikas', cat: 'electrician', bio: 'Certified electrician for home and office.' },
    { email: 'lina@pro.lt', name: 'Lina Valymas', cat: 'cleaning', bio: 'Eco-friendly cleaning services.' },
    { email: 'andrius@pro.lt', name: 'Andrius Meistras', cat: 'handyman', bio: 'I can fix anything in your house.' },
    { email: 'vytas@pro.lt', name: 'Vytas Baldai', cat: 'furniture-assembly', bio: 'Expert in IKEA and other furniture assembly.' },
    { email: 'paulius@pro.lt', name: 'Paulius Perkraustymas', cat: 'moving-help', bio: 'Fast and safe moving services in Vilnius.' },
    { email: 'rokas@pro.lt', name: 'Rokas Vamzdžiai', cat: 'plumber', bio: 'Emergency plumbing services 24/7.' },
    { email: 'darius@pro.lt', name: 'Darius Srovė', cat: 'electrician', bio: 'High voltage specialist.' },
  ];

  for (const p of providers) {
    const category = await prisma.serviceCategory.findUnique({ where: { slug: p.cat } });
    await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: {
        email: p.email,
        name: p.name,
        password: hashedPassword,
        role: 'PROVIDER',
        providerProfile: {
          create: {
            bio: p.bio,
            serviceArea: 'Vilnius',
            languages: ['Lithuanian', 'English'],
            ratingAvg: 4.5 + Math.random() * 0.5,
            completedJobs: Math.floor(Math.random() * 50),
            isVerified: true,
            verificationTier: 'TIER1_ID_VERIFIED',
            responseTime: 'Usually responds in 30 mins',
            categories: {
              connect: { id: category?.id },
            },
          },
        },
      },
    });
  }

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
