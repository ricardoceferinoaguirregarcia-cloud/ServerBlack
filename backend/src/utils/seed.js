require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../config/database');

async function main() {
  console.log('🌱 Seeding database...');

  const password = await bcrypt.hash('password123', 12);

  // Create demo business owner
  const owner = await prisma.user.upsert({
    where: { email: 'demo@bookeasy.com' },
    update: {},
    create: {
      email: 'demo@bookeasy.com',
      password,
      name: 'Demo Owner',
      role: 'BUSINESS_OWNER',
    },
  });

  // Create demo business
  const business = await prisma.business.upsert({
    where: { slug: 'salon-bella-vista' },
    update: {},
    create: {
      slug: 'salon-bella-vista',
      name: 'Salón Bella Vista',
      description: 'Tu salón de belleza de confianza',
      category: 'beauty',
      phone: '+52 555 123 4567',
      email: 'info@bellavista.com',
      address: 'Av. Insurgentes 456, CDMX',
      city: 'Ciudad de México',
      country: 'MX',
      ownerId: owner.id,
      schedules: {
        create: [
          { dayOfWeek: 'MONDAY', isOpen: true, openTime: '09:00', closeTime: '19:00' },
          { dayOfWeek: 'TUESDAY', isOpen: true, openTime: '09:00', closeTime: '19:00' },
          { dayOfWeek: 'WEDNESDAY', isOpen: true, openTime: '09:00', closeTime: '19:00' },
          { dayOfWeek: 'THURSDAY', isOpen: true, openTime: '09:00', closeTime: '19:00' },
          { dayOfWeek: 'FRIDAY', isOpen: true, openTime: '09:00', closeTime: '19:00' },
          { dayOfWeek: 'SATURDAY', isOpen: true, openTime: '10:00', closeTime: '17:00' },
          { dayOfWeek: 'SUNDAY', isOpen: false, openTime: '10:00', closeTime: '15:00' },
        ],
      },
    },
  });

  // Services
  const services = await Promise.all([
    prisma.service.upsert({
      where: { id: 'service-001' },
      update: {},
      create: { id: 'service-001', name: 'Corte de Cabello', description: 'Corte profesional', duration: 45, price: 250, color: '#8B5CF6', businessId: business.id },
    }),
    prisma.service.upsert({
      where: { id: 'service-002' },
      update: {},
      create: { id: 'service-002', name: 'Manicure', description: 'Manicure completo con esmalte', duration: 60, price: 180, color: '#EC4899', businessId: business.id },
    }),
    prisma.service.upsert({
      where: { id: 'service-003' },
      update: {},
      create: { id: 'service-003', name: 'Facial Hidratante', description: 'Tratamiento facial rejuvenecedor', duration: 90, price: 450, color: '#10B981', businessId: business.id },
    }),
  ]);

  // Staff
  const staff = await prisma.staff.upsert({
    where: { id: 'staff-001' },
    update: {},
    create: {
      id: 'staff-001',
      name: 'Ana García',
      email: 'ana@bellavista.com',
      bio: 'Estilista con 10 años de experiencia',
      businessId: business.id,
      schedules: {
        create: [
          { dayOfWeek: 'MONDAY', isAvailable: true, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 'TUESDAY', isAvailable: true, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 'WEDNESDAY', isAvailable: true, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 'THURSDAY', isAvailable: true, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 'FRIDAY', isAvailable: true, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 'SATURDAY', isAvailable: false, startTime: '10:00', endTime: '15:00' },
          { dayOfWeek: 'SUNDAY', isAvailable: false, startTime: '10:00', endTime: '15:00' },
        ],
      },
      services: {
        create: services.map((s) => ({ serviceId: s.id })),
      },
    },
  });

  console.log('✅ Seed completado!');
  console.log('📧 Email: demo@bookeasy.com');
  console.log('🔑 Password: password123');
  console.log('🏪 Business slug: salon-bella-vista');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
