export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'SUPER_ADMIN' | 'BUSINESS_OWNER' | 'STAFF' | 'CUSTOMER';
  business?: { id: string; slug: string; name: string; isActive: boolean; logoUrl?: string };
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  description?: string;
  category: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  city?: string;
  country: string;
  timezone: string;
  currency: string;
  logoUrl?: string;
  coverUrl?: string;
  isActive: boolean;
  settings: Record<string, unknown>;
  schedules: BusinessSchedule[];
  services?: Service[];
  staff?: Staff[];
}

export interface BusinessSchedule {
  id: string;
  dayOfWeek: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number;
  price: number | string;
  currency: string;
  maxCapacity: number;
  isActive: boolean;
  color: string;
  imageUrl?: string;
  requiresPayment: boolean;
}

export interface Staff {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  bio?: string;
  avatarUrl?: string;
  isActive: boolean;
  services: { service: { id: string; name: string } }[];
  schedules: StaffSchedule[];
}

export interface StaffSchedule {
  id: string;
  dayOfWeek: string;
  isAvailable: boolean;
  startTime: string;
  endTime: string;
}

export interface Booking {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED' | 'FAILED';
  totalPrice: number | string;
  notes?: string;
  customerNotes?: string;
  cancelReason?: string;
  service: { name: string; duration: number; color?: string };
  staff?: { name: string };
  customer?: { name: string; email: string; phone?: string };
  business?: { name: string; address?: string; phone?: string };
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  notes?: string;
  createdAt: string;
  _count?: { bookings: number };
}

export interface TimeSlot {
  time: string;
  endTime: string;
  staffId?: string;
  staffName?: string;
}

export interface StatsData {
  totalBookings: number;
  monthBookings: number;
  todayBookings: number;
  totalRevenue: number;
  totalCustomers: number;
}
