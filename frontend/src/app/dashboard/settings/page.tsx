'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { Business } from '@/types';
import { Save, Copy, ExternalLink } from 'lucide-react';

export default function SettingsPage() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [form, setForm] = useState<Partial<Business>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/businesses/me').then(({ data }) => {
      setBusiness(data);
      setForm(data);
    });
  }, []);

  const handleChange = (key: string, value: string) => setForm({ ...form, [key]: value });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/businesses/me', form);
      setBusiness(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setLoading(false);
    }
  };

  const bookingUrl = business ? `${process.env.NEXT_PUBLIC_APP_URL}/book/${business.slug}` : '';

  if (!business) return <div className="animate-pulse h-96 bg-gray-100 rounded-xl" />;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración del negocio</h1>
        <p className="text-gray-500 text-sm">Actualiza la información de tu negocio</p>
      </div>

      {/* Booking URL */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
        <p className="text-sm font-medium text-indigo-800 mb-2">Tu página de reservas</p>
        <div className="flex items-center gap-2">
          <input readOnly value={bookingUrl} className="flex-1 bg-white border rounded-lg px-3 py-2 text-sm text-gray-700" />
          <button onClick={() => navigator.clipboard.writeText(bookingUrl)} className="p-2 bg-white border rounded-lg hover:bg-gray-50">
            <Copy className="w-4 h-4 text-gray-500" />
          </button>
          <a href={bookingUrl} target="_blank" rel="noreferrer" className="p-2 bg-white border rounded-lg hover:bg-gray-50">
            <ExternalLink className="w-4 h-4 text-gray-500" />
          </a>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white border rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Información general</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del negocio</label>
          <input value={form.name || ''} onChange={(e) => handleChange('name', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <textarea rows={3} value={form.description || ''} onChange={(e) => handleChange('description', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input value={form.phone || ''} onChange={(e) => handleChange('phone', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={form.email || ''} onChange={(e) => handleChange('email', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sitio web</label>
          <input type="url" value={form.website || ''} onChange={(e) => handleChange('website', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="https://..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
          <input value={form.address || ''} onChange={(e) => handleChange('address', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ciudad</label>
            <input value={form.city || ''} onChange={(e) => handleChange('city', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
            <select value={form.currency || 'MXN'} onChange={(e) => handleChange('currency', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="MXN">MXN</option>
              <option value="USD">USD</option>
              <option value="COP">COP</option>
              <option value="ARS">ARS</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={loading} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          <Save className="w-4 h-4" />
          {loading ? 'Guardando...' : saved ? '¡Guardado!' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  );
}
