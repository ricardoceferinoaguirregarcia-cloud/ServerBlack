'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { formatDate, formatTime, formatPrice, STATUS_LABELS } from '@/lib/utils';
import type { Booking } from '@/types';
import { Calendar, Search, Filter } from 'lucide-react';
import { format } from 'date-fns';

const STATUSES = ['', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (status) params.append('status', status);
      if (date) params.append('date', date);
      const { data } = await api.get(`/bookings?${params}`);
      setBookings(data.bookings);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [page, status, date]);

  const updateStatus = async (id: string, newStatus: string, cancelReason?: string) => {
    await api.patch(`/bookings/${id}/status`, { status: newStatus, cancelReason });
    setSelected(null);
    fetch();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reservas</h1>
        <p className="text-gray-500 text-sm">Gestiona todas las citas de tu negocio</p>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-4 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-40">
          <Calendar className="w-4 h-4 text-gray-400" />
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} className="text-sm border rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          {date && <button onClick={() => { setDate(''); setPage(1); }} className="text-xs text-gray-400 hover:text-gray-600">×</button>}
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="text-sm border rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">Todos los estados</option>
            {STATUSES.slice(1).map((s) => <option key={s} value={s}>{STATUS_LABELS[s]?.label}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto" /></div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-sm">No hay reservas con estos filtros</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Cliente', 'Servicio', 'Fecha', 'Hora', 'Personal', 'Estado', 'Total', ''].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{b.customer?.name}</p>
                      <p className="text-xs text-gray-500">{b.customer?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: b.service?.color || '#6366f1' }} />
                        <span className="text-gray-700">{b.service?.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {format(new Date(b.date), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatTime(b.startTime)}</td>
                    <td className="px-4 py-3 text-gray-600">{b.staff?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_LABELS[b.status]?.color}`}>
                        {STATUS_LABELS[b.status]?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{formatPrice(b.totalPrice)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(b)} className="text-xs text-indigo-600 hover:underline">Gestionar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {total > 10 && (
          <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
            <span className="text-xs text-gray-500">Mostrando {(page - 1) * 10 + 1}–{Math.min(page * 10, total)} de {total}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 text-xs border rounded disabled:opacity-50 hover:bg-white">Anterior</button>
              <button disabled={page * 10 >= total} onClick={() => setPage(p => p + 1)} className="px-3 py-1 text-xs border rounded disabled:opacity-50 hover:bg-white">Siguiente</button>
            </div>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-4">Gestionar reserva</h2>
            <div className="space-y-2 text-sm mb-6">
              <div className="flex justify-between"><span className="text-gray-500">Cliente:</span><span className="font-medium">{selected.customer?.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Email:</span><span>{selected.customer?.email}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Servicio:</span><span>{selected.service?.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Fecha:</span><span>{format(new Date(selected.date), 'dd/MM/yyyy')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Hora:</span><span>{formatTime(selected.startTime)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Total:</span><span className="font-semibold">{formatPrice(selected.totalPrice)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Estado:</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_LABELS[selected.status]?.color}`}>{STATUS_LABELS[selected.status]?.label}</span>
              </div>
              {selected.notes && <div className="flex justify-between"><span className="text-gray-500">Notas:</span><span className="text-right">{selected.notes}</span></div>}
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {['CONFIRMED', 'COMPLETED', 'NO_SHOW'].map((s) => (
                <button key={s} onClick={() => updateStatus(selected.id, s)} disabled={selected.status === s} className="text-xs py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                  Marcar: {STATUS_LABELS[s]?.label}
                </button>
              ))}
              <button onClick={() => { const r = prompt('Motivo de cancelación (opcional):') || ''; updateStatus(selected.id, 'CANCELLED', r); }} className="text-xs py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50">
                Cancelar reserva
              </button>
            </div>
            <button onClick={() => setSelected(null)} className="w-full text-sm text-gray-500 hover:text-gray-700">Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}
