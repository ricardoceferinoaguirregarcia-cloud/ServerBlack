'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { formatPrice, formatTime, DAY_NAMES } from '@/lib/utils';
import type { Business, Service, Staff, TimeSlot } from '@/types';
import { Calendar, Clock, MapPin, Phone, CheckCircle, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { format, addDays, isBefore, startOfToday } from 'date-fns';
import { es } from 'date-fns/locale';

type Step = 'service' | 'staff' | 'date' | 'time' | 'info' | 'confirm' | 'success';

interface BookingForm {
  service: Service | null;
  staff: Staff | null;
  date: Date | null;
  slot: TimeSlot | null;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<Step>('service');
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [weekOffset, setWeekOffset] = useState(0);
  const [form, setForm] = useState<BookingForm>({
    service: null, staff: null, date: null, slot: null,
    name: '', email: '', phone: '', notes: '',
  });

  useEffect(() => {
    api.get(`/businesses/public/${slug}`)
      .then(({ data }) => setBusiness(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (step === 'time' && form.service && form.date) {
      setLoadingSlots(true);
      const params = new URLSearchParams({
        businessId: business!.id,
        serviceId: form.service.id,
        date: format(form.date, 'yyyy-MM-dd'),
      });
      if (form.staff) params.append('staffId', form.staff.id);
      api.get(`/bookings/slots?${params}`)
        .then(({ data }) => setSlots(data))
        .catch(() => setSlots([]))
        .finally(() => setLoadingSlots(false));
    }
  }, [step, form.service, form.date, form.staff]);

  const getWeekDays = () => {
    const today = startOfToday();
    return Array.from({ length: 7 }, (_, i) => addDays(today, weekOffset * 7 + i));
  };

  const isDayOpen = (date: Date) => {
    if (!business) return false;
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const day = days[date.getDay()];
    const schedule = business.schedules?.find((s) => s.dayOfWeek === day);
    return schedule?.isOpen ?? false;
  };

  const handleSubmit = async () => {
    if (!form.service || !form.date || !form.slot || !form.name || !form.email) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        businessId: business!.id,
        serviceId: form.service.id,
        staffId: form.slot.staffId || undefined,
        date: format(form.date, 'yyyy-MM-dd'),
        startTime: form.slot.time,
        customerName: form.name,
        customerEmail: form.email,
        customerPhone: form.phone,
        notes: form.notes,
      });
      setBookingId(data.id);
      setStep('success');
    } catch {
      alert('Error al crear la reserva. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Negocio no encontrado</h2>
          <p className="text-gray-500 text-sm mt-2">El enlace puede estar incorrecto o el negocio ya no está disponible.</p>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Reserva confirmada!</h2>
          <p className="text-gray-500 text-sm mb-6">Recibirás un email de confirmación con todos los detalles.</p>
          <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-2 text-left mb-6">
            <div className="flex justify-between"><span className="text-gray-500">Servicio:</span><span className="font-medium">{form.service?.name}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Fecha:</span><span className="font-medium">{form.date ? format(form.date, "d 'de' MMMM", { locale: es }) : ''}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Hora:</span><span className="font-medium">{form.slot ? formatTime(form.slot.time) : ''}</span></div>
            {form.slot?.staffName && <div className="flex justify-between"><span className="text-gray-500">Con:</span><span className="font-medium">{form.slot.staffName}</span></div>}
          </div>
          <button onClick={() => { setStep('service'); setForm({ service: null, staff: null, date: null, slot: null, name: '', email: '', phone: '', notes: '' }); }} className="w-full border text-gray-700 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
            Hacer otra reserva
          </button>
        </div>
      </div>
    );
  }

  const staffForService = business.staff?.filter((s) =>
    s.services.some((ss) => ss.serviceId === form.service?.id)
  ) ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Business header */}
      <div className="bg-white border-b">
        {business.coverUrl && (
          <div className="h-32 bg-gradient-to-r from-indigo-400 to-purple-500" style={{ backgroundImage: `url(${business.coverUrl})`, backgroundSize: 'cover' }} />
        )}
        <div className="max-w-2xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-gray-900">{business.name}</h1>
          {business.description && <p className="text-sm text-gray-500 mt-0.5">{business.description}</p>}
          <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-400">
            {business.address && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{business.address}{business.city && `, ${business.city}`}</span>}
            {business.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{business.phone}</span>}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Progress */}
        <div className="flex items-center justify-between mb-8 text-xs font-medium">
          {['Servicio', 'Personal', 'Fecha', 'Hora', 'Datos', 'Confirmar'].map((label, i) => {
            const steps: Step[] = ['service', 'staff', 'date', 'time', 'info', 'confirm'];
            const isActive = steps.indexOf(step) === i;
            const isDone = steps.indexOf(step) > i;
            return (
              <div key={label} className="flex items-center gap-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${isDone ? 'bg-indigo-600 text-white' : isActive ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-600' : 'bg-gray-100 text-gray-400'}`}>
                  {isDone ? '✓' : i + 1}
                </div>
                <span className={`hidden sm:block ${isActive ? 'text-indigo-700' : 'text-gray-400'}`}>{label}</span>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6">
          {/* Step: Service */}
          {step === 'service' && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Selecciona un servicio</h2>
              <div className="space-y-3">
                {business.services?.filter((s) => s.isActive !== false).map((service) => (
                  <button
                    key={service.id}
                    onClick={() => { setForm({ ...form, service, staff: null }); setStep(staffForService.length > 0 ? 'staff' : 'date'); }}
                    className="w-full flex items-center justify-between p-4 border rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-colors group"
                  >
                    <div className="flex items-center gap-3 text-left">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: service.color }} />
                      <div>
                        <p className="font-semibold text-gray-900">{service.name}</p>
                        {service.description && <p className="text-xs text-gray-500">{service.description}</p>}
                        <div className="flex items-center gap-3 mt-1">
                          <span className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" />{service.duration} min</span>
                          <span className="text-xs font-medium text-indigo-600">{formatPrice(service.price, service.currency)}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-indigo-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step: Staff */}
          {step === 'staff' && form.service && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Elige tu especialista</h2>
              <p className="text-sm text-gray-500 mb-4">Puedes elegir cualquier especialista disponible</p>
              <div className="space-y-3">
                <button
                  onClick={() => { setForm({ ...form, staff: null }); setStep('date'); }}
                  className="w-full flex items-center gap-3 p-4 border rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">Cualquier especialista</p>
                    <p className="text-xs text-gray-500">Primera disponibilidad</p>
                  </div>
                </button>
                {business.staff?.filter((s) => s.services.some((ss) => ss.serviceId === form.service?.id)).map((staff) => (
                  <button
                    key={staff.id}
                    onClick={() => { setForm({ ...form, staff }); setStep('date'); }}
                    className="w-full flex items-center gap-3 p-4 border rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-indigo-700">{staff.name[0]}</span>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">{staff.name}</p>
                      {staff.bio && <p className="text-xs text-gray-500">{staff.bio}</p>}
                    </div>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep('service')} className="mt-4 text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" />Volver
              </button>
            </div>
          )}

          {/* Step: Date */}
          {step === 'date' && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Selecciona una fecha</h2>
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))} disabled={weekOffset === 0} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm text-gray-600 font-medium">
                  {format(addDays(startOfToday(), weekOffset * 7), "MMMM yyyy", { locale: es })}
                </span>
                <button onClick={() => setWeekOffset(weekOffset + 1)} className="p-1.5 rounded-lg hover:bg-gray-100">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {getWeekDays().map((day) => {
                  const isDisabled = isBefore(day, startOfToday()) || !isDayOpen(day);
                  const isSelected = form.date && format(form.date, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
                  return (
                    <button
                      key={day.toISOString()}
                      disabled={isDisabled}
                      onClick={() => { setForm({ ...form, date: day }); setStep('time'); }}
                      className={`flex flex-col items-center p-2 rounded-xl text-xs transition-colors ${isDisabled ? 'opacity-30 cursor-not-allowed' : isSelected ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50 hover:text-indigo-700'}`}
                    >
                      <span className="font-medium uppercase">{format(day, 'EEE', { locale: es }).slice(0, 3)}</span>
                      <span className={`text-base font-bold mt-0.5 ${isSelected ? 'text-white' : 'text-gray-900'}`}>{format(day, 'd')}</span>
                    </button>
                  );
                })}
              </div>
              <button onClick={() => setStep(business.staff?.length ? 'staff' : 'service')} className="mt-4 text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" />Volver
              </button>
            </div>
          )}

          {/* Step: Time */}
          {step === 'time' && form.date && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Selecciona el horario</h2>
              <p className="text-sm text-gray-500 mb-4">
                {format(form.date, "EEEE d 'de' MMMM", { locale: es })}
              </p>
              {loadingSlots ? (
                <div className="text-center py-8"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto" /></div>
              ) : slots.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  No hay horarios disponibles para este día
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={`${slot.time}-${slot.staffId}`}
                      onClick={() => { setForm({ ...form, slot }); setStep('info'); }}
                      className="p-2.5 border rounded-xl text-sm font-medium hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      {formatTime(slot.time)}
                    </button>
                  ))}
                </div>
              )}
              <button onClick={() => setStep('date')} className="mt-4 text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" />Volver
              </button>
            </div>
          )}

          {/* Step: Info */}
          {step === 'info' && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Tus datos</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Tu nombre" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="tu@email.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="+52 555 000 0000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notas (opcional)</label>
                  <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Algún detalle especial..." />
                </div>
                <button
                  onClick={() => { if (!form.name || !form.email) return; setStep('confirm'); }}
                  className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Continuar
                </button>
              </div>
              <button onClick={() => setStep('time')} className="mt-4 text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" />Volver
              </button>
            </div>
          )}

          {/* Step: Confirm */}
          {step === 'confirm' && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Confirmar reserva</h2>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm mb-6">
                <div className="flex justify-between"><span className="text-gray-500">Servicio</span><span className="font-semibold">{form.service?.name}</span></div>
                {form.slot?.staffName && <div className="flex justify-between"><span className="text-gray-500">Especialista</span><span className="font-medium">{form.slot.staffName}</span></div>}
                <div className="flex justify-between"><span className="text-gray-500">Fecha</span><span className="font-medium">{form.date ? format(form.date, "d 'de' MMMM yyyy", { locale: es }) : ''}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Hora</span><span className="font-medium">{form.slot ? formatTime(form.slot.time) : ''} – {form.slot ? formatTime(form.slot.endTime) : ''}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Duración</span><span className="font-medium">{form.service?.duration} min</span></div>
                <div className="border-t pt-3 flex justify-between"><span className="font-semibold">Total</span><span className="font-bold text-lg text-indigo-700">{form.service ? formatPrice(form.service.price, form.service.currency) : ''}</span></div>
                <div className="border-t pt-3 text-gray-500">
                  <p><span className="font-medium text-gray-700">Nombre:</span> {form.name}</p>
                  <p><span className="font-medium text-gray-700">Email:</span> {form.email}</p>
                  {form.phone && <p><span className="font-medium text-gray-700">Tel:</span> {form.phone}</p>}
                </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Procesando...' : 'Confirmar reserva'}
              </button>
              <button onClick={() => setStep('info')} className="mt-3 w-full text-sm text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1">
                <ChevronLeft className="w-4 h-4" />Editar datos
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Reservas gestionadas por{' '}
          <a href="/" className="text-indigo-500 hover:underline">BookEasy</a>
        </p>
      </div>
    </div>
  );
}
