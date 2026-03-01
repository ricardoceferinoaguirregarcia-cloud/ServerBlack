'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { formatPrice, STATUS_LABELS } from '@/lib/utils';
import type { StatsData, Booking } from '@/types';
import { Calendar, Users, TrendingUp, Clock, ArrowRight, Plus } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (user?.business) {
      api.get('/businesses/me/stats').then((r) => setStats(r.data)).catch(() => {});
      api.get('/bookings?limit=5').then((r) => setRecentBookings(r.data.bookings)).catch(() => {});
    }
  }, [user]);

  if (!user?.business) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
          <Calendar className="w-8 h-8 text-indigo-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Configura tu negocio</h2>
        <p className="text-gray-500 mb-6 max-w-sm">Para empezar a recibir reservas, primero configura los datos de tu negocio.</p>
        <Link href="/dashboard/setup" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
          Configurar negocio
        </Link>
      </div>
    );
  }

  const statCards = [
    { label: 'Reservas hoy', value: stats?.todayBookings ?? '-', icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Este mes', value: stats?.monthBookings ?? '-', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total clientes', value: stats?.totalCustomers ?? '-', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Ingresos totales', value: stats ? formatPrice(stats.totalRevenue) : '-', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resumen</h1>
          <p className="text-gray-500 text-sm">Bienvenido, {user.name}</p>
        </div>
        <Link href="/dashboard/bookings" className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
          <Plus className="w-4 h-4" />
          Nueva reserva
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border p-4">
            <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { href: '/dashboard/services', label: 'Gestionar servicios', desc: 'Agrega o edita tus servicios', icon: Clock },
          { href: '/dashboard/staff', label: 'Gestionar personal', desc: 'Administra tu equipo', icon: Users },
          { href: `/book/${user.business.slug}`, label: 'Ver tu página', desc: 'Comparte con tus clientes', icon: ArrowRight, target: '_blank' },
        ].map(({ href, label, desc, icon: Icon, target }) => (
          <Link key={href} href={href} target={target} className="bg-white border rounded-xl p-4 hover:border-indigo-200 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900 text-sm">{label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </div>
              <Icon className="w-4 h-4 text-gray-400 group-hover:text-indigo-600 transition-colors" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent bookings */}
      <div className="bg-white border rounded-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-semibold text-gray-900">Últimas reservas</h2>
          <Link href="/dashboard/bookings" className="text-sm text-indigo-600 hover:underline">Ver todas</Link>
        </div>
        {recentBookings.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">No hay reservas aún</div>
        ) : (
          <div className="divide-y">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: booking.service?.color || '#6366f1' }} />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{booking.customer?.name || 'Cliente'}</p>
                    <p className="text-xs text-gray-500">{booking.service.name} · {booking.startTime}</p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_LABELS[booking.status]?.color}`}>
                  {STATUS_LABELS[booking.status]?.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
