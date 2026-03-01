const prisma = require('../config/database');

const getSchedule = async (req, res, next) => {
  try {
    const schedules = await prisma.businessSchedule.findMany({
      where: { businessId: req.business.id },
      orderBy: { dayOfWeek: 'asc' },
    });
    res.json(schedules);
  } catch (error) {
    next(error);
  }
};

const updateSchedule = async (req, res, next) => {
  try {
    const { schedule } = req.body; // Array of { dayOfWeek, isOpen, openTime, closeTime }
    const businessId = req.business.id;

    const updated = await prisma.$transaction(
      schedule.map((s) =>
        prisma.businessSchedule.upsert({
          where: { businessId_dayOfWeek: { businessId, dayOfWeek: s.dayOfWeek } },
          update: { isOpen: s.isOpen, openTime: s.openTime, closeTime: s.closeTime },
          create: { businessId, dayOfWeek: s.dayOfWeek, isOpen: s.isOpen, openTime: s.openTime, closeTime: s.closeTime },
        })
      )
    );

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSchedule, updateSchedule };
