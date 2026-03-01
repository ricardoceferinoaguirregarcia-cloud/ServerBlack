const prisma = require('../config/database');
const { getAvailableSlots } = require('../services/availabilityService');
const { sendEmail } = require('../config/email');

const getSlots = async (req, res, next) => {
  try {
    const { businessId, serviceId, staffId, date } = req.query;
    if (!businessId || !serviceId || !date) {
      return res.status(400).json({ error: 'businessId, serviceId y date son requeridos' });
    }

    const slots = await getAvailableSlots({ businessId, serviceId, staffId, date });
    res.json(slots);
  } catch (error) {
    next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const { businessId, serviceId, staffId, date, startTime, customerName, customerEmail, customerPhone, notes } = req.body;

    const service = await prisma.service.findFirst({ where: { id: serviceId, businessId, isActive: true } });
    if (!service) return res.status(404).json({ error: 'Servicio no encontrado' });

    // Calculate end time
    const [h, m] = startTime.split(':').map(Number);
    const endMinutes = h * 60 + m + service.duration;
    const endTime = `${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`;

    // Upsert customer
    const customer = await prisma.customer.upsert({
      where: { businessId_email: { businessId, email: customerEmail } },
      update: { name: customerName, phone: customerPhone },
      create: { name: customerName, email: customerEmail, phone: customerPhone, businessId },
    });

    // Check slot still available
    const bookingDate = new Date(date);
    const startOfDay = new Date(bookingDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);

    const conflictQuery = {
      businessId, serviceId, startTime,
      date: { gte: startOfDay, lte: endOfDay },
      status: { notIn: ['CANCELLED'] },
    };
    if (staffId) conflictQuery.staffId = staffId;

    const conflict = await prisma.booking.findFirst({ where: conflictQuery });
    if (conflict) return res.status(409).json({ error: 'El horario ya no está disponible' });

    const booking = await prisma.booking.create({
      data: {
        businessId, serviceId,
        staffId: staffId || null,
        customerId: customer.id,
        date: bookingDate,
        startTime, endTime,
        totalPrice: service.price,
        notes,
        status: 'CONFIRMED',
        paymentStatus: service.requiresPayment ? 'PENDING' : 'PAID',
      },
      include: {
        service: { select: { name: true, duration: true, price: true } },
        staff: { select: { name: true } },
        business: { select: { name: true, phone: true, address: true } },
        customer: true,
      },
    });

    // Send confirmation email
    await sendEmail({
      to: customerEmail,
      subject: `Reserva confirmada - ${booking.business.name}`,
      html: `
        <h2>¡Tu reserva está confirmada!</h2>
        <p><strong>Servicio:</strong> ${booking.service.name}</p>
        <p><strong>Fecha:</strong> ${new Date(booking.date).toLocaleDateString('es-MX')}</p>
        <p><strong>Hora:</strong> ${booking.startTime}</p>
        ${booking.staff ? `<p><strong>Con:</strong> ${booking.staff.name}</p>` : ''}
        <p><strong>Negocio:</strong> ${booking.business.name}</p>
        ${booking.business.address ? `<p><strong>Dirección:</strong> ${booking.business.address}</p>` : ''}
      `,
    });

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
};

const getBookings = async (req, res, next) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = { businessId: req.business.id };
    if (status) where.status = status;
    if (date) {
      const d = new Date(date);
      const startOfDay = new Date(d.setHours(0, 0, 0, 0));
      const endOfDay = new Date(d.setHours(23, 59, 59, 999));
      where.date = { gte: startOfDay, lte: endOfDay };
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          service: { select: { name: true, duration: true, color: true } },
          staff: { select: { name: true } },
          customer: { select: { name: true, email: true, phone: true } },
        },
        orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
        skip,
        take: parseInt(limit),
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({ bookings, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, cancelReason } = req.body;

    const booking = await prisma.booking.findFirst({
      where: { id, businessId: req.business.id },
      include: { customer: true, service: true },
    });
    if (!booking) return res.status(404).json({ error: 'Reserva no encontrada' });

    const updated = await prisma.booking.update({
      where: { id },
      data: { status, ...(cancelReason && { cancelReason }) },
    });

    if (status === 'CANCELLED' && booking.customer?.email) {
      await sendEmail({
        to: booking.customer.email,
        subject: 'Tu reserva fue cancelada',
        html: `<p>Tu reserva de <strong>${booking.service.name}</strong> ha sido cancelada. ${cancelReason ? `Motivo: ${cancelReason}` : ''}</p>`,
      });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        service: true,
        staff: { select: { id: true, name: true, avatarUrl: true } },
        customer: true,
        business: { select: { name: true, address: true, phone: true, logoUrl: true } },
      },
    });
    if (!booking) return res.status(404).json({ error: 'Reserva no encontrada' });
    res.json(booking);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSlots, createBooking, getBookings, updateBookingStatus, getBookingById };
