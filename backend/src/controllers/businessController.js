const prisma = require('../config/database');

const slugify = (text) =>
  text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 60);

const createBusiness = async (req, res, next) => {
  try {
    const { name, category, description, phone, email, address, city, country, timezone, currency } = req.body;

    const existingBusiness = await prisma.business.findUnique({ where: { ownerId: req.user.id } });
    if (existingBusiness) {
      return res.status(409).json({ error: 'Ya tienes un negocio registrado' });
    }

    let slug = slugify(name);
    const slugExists = await prisma.business.findUnique({ where: { slug } });
    if (slugExists) slug = `${slug}-${Date.now()}`;

    // Create business with default schedule (Mon-Fri 9am-6pm)
    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
    const business = await prisma.business.create({
      data: {
        name, slug, category, description, phone, email, address, city,
        country: country || 'MX',
        timezone: timezone || 'America/Mexico_City',
        currency: currency || 'MXN',
        ownerId: req.user.id,
        schedules: {
          create: days.map((day, i) => ({
            dayOfWeek: day,
            isOpen: i < 5,
            openTime: '09:00',
            closeTime: '18:00',
          })),
        },
      },
      include: { schedules: true },
    });

    res.status(201).json(business);
  } catch (error) {
    next(error);
  }
};

const getMyBusiness = async (req, res, next) => {
  try {
    const business = await prisma.business.findUnique({
      where: { ownerId: req.user.id },
      include: {
        schedules: true,
        _count: { select: { services: true, staff: true, bookings: true, customers: true } },
      },
    });

    if (!business) return res.status(404).json({ error: 'Negocio no encontrado' });
    res.json(business);
  } catch (error) {
    next(error);
  }
};

const updateBusiness = async (req, res, next) => {
  try {
    const { name, description, phone, email, website, address, city, country, timezone, currency, logoUrl, coverUrl, settings } = req.body;

    const business = await prisma.business.update({
      where: { ownerId: req.user.id },
      data: { name, description, phone, email, website, address, city, country, timezone, currency, logoUrl, coverUrl, settings },
    });

    res.json(business);
  } catch (error) {
    next(error);
  }
};

const getBusinessBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const business = await prisma.business.findUnique({
      where: { slug, isActive: true },
      select: {
        id: true, slug: true, name: true, description: true, category: true,
        phone: true, email: true, website: true, address: true, city: true,
        country: true, timezone: true, currency: true, logoUrl: true, coverUrl: true,
        schedules: true,
        services: {
          where: { isActive: true },
          select: {
            id: true, name: true, description: true, duration: true,
            price: true, currency: true, maxCapacity: true, color: true, imageUrl: true, requiresPayment: true,
          },
        },
        staff: {
          where: { isActive: true },
          select: { id: true, name: true, bio: true, avatarUrl: true, services: { select: { serviceId: true } } },
        },
      },
    });

    if (!business) return res.status(404).json({ error: 'Negocio no encontrado' });
    res.json(business);
  } catch (error) {
    next(error);
  }
};

const getBusinessStats = async (req, res, next) => {
  try {
    const businessId = req.business.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [totalBookings, monthBookings, todayBookings, revenue, customers] = await Promise.all([
      prisma.booking.count({ where: { businessId } }),
      prisma.booking.count({ where: { businessId, createdAt: { gte: startOfMonth } } }),
      prisma.booking.count({ where: { businessId, date: { gte: startOfToday } } }),
      prisma.booking.aggregate({
        where: { businessId, paymentStatus: 'PAID' },
        _sum: { totalPrice: true },
      }),
      prisma.customer.count({ where: { businessId } }),
    ]);

    res.json({
      totalBookings,
      monthBookings,
      todayBookings,
      totalRevenue: revenue._sum.totalPrice || 0,
      totalCustomers: customers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBusiness, getMyBusiness, updateBusiness, getBusinessBySlug, getBusinessStats };
