const prisma = require('../config/database');

const createStaff = async (req, res, next) => {
  try {
    const { name, email, phone, bio, avatarUrl, serviceIds, schedule } = req.body;

    const staff = await prisma.staff.create({
      data: {
        name, email, phone, bio, avatarUrl,
        businessId: req.business.id,
        ...(serviceIds?.length && {
          services: { create: serviceIds.map((serviceId) => ({ serviceId })) },
        }),
        ...(schedule?.length && {
          schedules: { create: schedule },
        }),
      },
      include: {
        services: { include: { service: { select: { id: true, name: true } } } },
        schedules: true,
      },
    });

    res.status(201).json(staff);
  } catch (error) {
    next(error);
  }
};

const getStaff = async (req, res, next) => {
  try {
    const staff = await prisma.staff.findMany({
      where: { businessId: req.business.id },
      include: {
        services: { include: { service: { select: { id: true, name: true } } } },
        schedules: true,
        _count: { select: { bookings: true } },
      },
      orderBy: { name: 'asc' },
    });

    res.json(staff);
  } catch (error) {
    next(error);
  }
};

const updateStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone, bio, avatarUrl, isActive, serviceIds } = req.body;

    const member = await prisma.staff.findFirst({ where: { id, businessId: req.business.id } });
    if (!member) return res.status(404).json({ error: 'Personal no encontrado' });

    const updated = await prisma.$transaction(async (tx) => {
      if (serviceIds !== undefined) {
        await tx.staffService.deleteMany({ where: { staffId: id } });
        if (serviceIds.length > 0) {
          await tx.staffService.createMany({
            data: serviceIds.map((serviceId) => ({ staffId: id, serviceId })),
          });
        }
      }

      return tx.staff.update({
        where: { id },
        data: { name, email, phone, bio, avatarUrl, ...(isActive !== undefined && { isActive }) },
        include: {
          services: { include: { service: { select: { id: true, name: true } } } },
          schedules: true,
        },
      });
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const updateStaffSchedule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { schedule } = req.body;

    const member = await prisma.staff.findFirst({ where: { id, businessId: req.business.id } });
    if (!member) return res.status(404).json({ error: 'Personal no encontrado' });

    await prisma.$transaction(async (tx) => {
      await tx.staffSchedule.deleteMany({ where: { staffId: id } });
      if (schedule?.length > 0) {
        await tx.staffSchedule.createMany({ data: schedule.map((s) => ({ ...s, staffId: id })) });
      }
    });

    const updated = await prisma.staff.findUnique({
      where: { id },
      include: { schedules: true },
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const member = await prisma.staff.findFirst({ where: { id, businessId: req.business.id } });
    if (!member) return res.status(404).json({ error: 'Personal no encontrado' });

    await prisma.staff.delete({ where: { id } });
    res.json({ message: 'Personal eliminado' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createStaff, getStaff, updateStaff, updateStaffSchedule, deleteStaff };
