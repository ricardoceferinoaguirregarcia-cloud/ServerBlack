const prisma = require('../config/database');

const createService = async (req, res, next) => {
  try {
    const { name, description, duration, price, currency, maxCapacity, color, imageUrl, requiresPayment } = req.body;

    const service = await prisma.service.create({
      data: {
        name, description, duration: parseInt(duration), price: parseFloat(price) || 0,
        currency: currency || req.business.currency,
        maxCapacity: parseInt(maxCapacity) || 1,
        color: color || '#6366f1',
        imageUrl, requiresPayment: Boolean(requiresPayment),
        businessId: req.business.id,
      },
    });

    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
};

const getServices = async (req, res, next) => {
  try {
    const services = await prisma.service.findMany({
      where: { businessId: req.business.id },
      include: {
        _count: { select: { bookings: true } },
        staffServices: { include: { staff: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(services);
  } catch (error) {
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, duration, price, currency, maxCapacity, color, imageUrl, requiresPayment, isActive } = req.body;

    const service = await prisma.service.findFirst({
      where: { id, businessId: req.business.id },
    });
    if (!service) return res.status(404).json({ error: 'Servicio no encontrado' });

    const updated = await prisma.service.update({
      where: { id },
      data: {
        name, description,
        ...(duration !== undefined && { duration: parseInt(duration) }),
        ...(price !== undefined && { price: parseFloat(price) }),
        currency, maxCapacity: maxCapacity ? parseInt(maxCapacity) : undefined,
        color, imageUrl,
        ...(requiresPayment !== undefined && { requiresPayment: Boolean(requiresPayment) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = await prisma.service.findFirst({ where: { id, businessId: req.business.id } });
    if (!service) return res.status(404).json({ error: 'Servicio no encontrado' });

    await prisma.service.delete({ where: { id } });
    res.json({ message: 'Servicio eliminado' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createService, getServices, updateService, deleteService };
