const prisma = require('../config/database');

const DAY_MAP = {
  0: 'SUNDAY', 1: 'MONDAY', 2: 'TUESDAY', 3: 'WEDNESDAY',
  4: 'THURSDAY', 5: 'FRIDAY', 6: 'SATURDAY',
};

const timeToMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const minutesToTime = (minutes) => {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
};

/**
 * Get available time slots for a service on a given date
 */
const getAvailableSlots = async ({ businessId, serviceId, staffId, date }) => {
  const parsedDate = new Date(date);
  const dayOfWeek = DAY_MAP[parsedDate.getDay()];

  // Get service details
  const service = await prisma.service.findFirst({
    where: { id: serviceId, businessId, isActive: true },
  });
  if (!service) throw Object.assign(new Error('Servicio no encontrado'), { status: 404 });

  // Get business schedule for the day
  const businessSchedule = await prisma.businessSchedule.findUnique({
    where: { businessId_dayOfWeek: { businessId, dayOfWeek } },
  });
  if (!businessSchedule || !businessSchedule.isOpen) return [];

  // Determine which staff to check
  let staffList = [];
  if (staffId) {
    const staff = await prisma.staff.findFirst({
      where: { id: staffId, businessId, isActive: true },
      include: { schedules: true },
    });
    if (staff) staffList = [staff];
  } else {
    staffList = await prisma.staff.findMany({
      where: {
        businessId, isActive: true,
        services: { some: { serviceId } },
      },
      include: { schedules: true },
    });
  }

  // Get all existing bookings for the date
  const startOfDay = new Date(parsedDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(parsedDate);
  endOfDay.setHours(23, 59, 59, 999);

  const existingBookings = await prisma.booking.findMany({
    where: {
      businessId,
      serviceId,
      date: { gte: startOfDay, lte: endOfDay },
      status: { notIn: ['CANCELLED'] },
    },
  });

  const openMinutes = timeToMinutes(businessSchedule.openTime);
  const closeMinutes = timeToMinutes(businessSchedule.closeTime);
  const slotDuration = service.duration;
  const allSlots = new Set();

  for (const staff of staffList) {
    const staffSchedule = staff.schedules.find((s) => s.dayOfWeek === dayOfWeek);
    if (!staffSchedule || !staffSchedule.isAvailable) continue;

    const staffStart = Math.max(openMinutes, timeToMinutes(staffSchedule.startTime));
    const staffEnd = Math.min(closeMinutes, timeToMinutes(staffSchedule.endTime));

    let current = staffStart;
    while (current + slotDuration <= staffEnd) {
      const slotTime = minutesToTime(current);
      const slotEndTime = minutesToTime(current + slotDuration);

      // Check if slot is already booked
      const isBooked = existingBookings.some(
        (b) => b.staffId === staff.id && b.startTime === slotTime
      );

      if (!isBooked) {
        allSlots.add(JSON.stringify({ time: slotTime, endTime: slotEndTime, staffId: staff.id, staffName: staff.name }));
      }

      current += slotDuration;
    }
  }

  // If no staff defined, use business schedule directly
  if (staffList.length === 0) {
    let current = openMinutes;
    while (current + slotDuration <= closeMinutes) {
      const slotTime = minutesToTime(current);
      const slotEndTime = minutesToTime(current + slotDuration);
      const isBooked = existingBookings.some((b) => b.startTime === slotTime);
      if (!isBooked) {
        allSlots.add(JSON.stringify({ time: slotTime, endTime: slotEndTime, staffId: null, staffName: null }));
      }
      current += slotDuration;
    }
  }

  return Array.from(allSlots).map((s) => JSON.parse(s)).sort((a, b) => a.time.localeCompare(b.time));
};

module.exports = { getAvailableSlots };
