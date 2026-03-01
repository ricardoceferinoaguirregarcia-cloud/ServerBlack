const prisma = require('../config/database');

const getCustomers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = { businessId: req.business.id };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          _count: { select: { bookings: true } },
          bookings: { orderBy: { createdAt: 'desc' }, take: 1, select: { createdAt: true, status: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.customer.count({ where }),
    ]);

    res.json({ customers, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    next(error);
  }
};

const getCustomerById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findFirst({
      where: { id, businessId: req.business.id },
      include: {
        bookings: {
          include: { service: { select: { name: true } }, staff: { select: { name: true } } },
          orderBy: { date: 'desc' },
        },
      },
    });

    if (!customer) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

module.exports = { getCustomers, getCustomerById };
