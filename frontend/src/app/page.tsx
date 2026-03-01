import Link from 'next/link';
import { Calendar, Clock, Users, BarChart3, Star, CheckCircle } from 'lucide-react';

const features = [
  { icon: Calendar, title: 'Agenda Online 24/7', desc: 'Tus clientes reservan cuando quieren, sin llamadas telefónicas.' },
  { icon: Users, title: 'Multi-personal', desc: 'Gestiona la disponibilidad de todo tu equipo en un solo lugar.' },
  { icon: Clock, title: 'Recordatorios automáticos', desc: 'Reduce las cancelaciones con notificaciones por email automáticas.' },
  { icon: BarChart3, title: 'Reportes y estadísticas', desc: 'Analiza el desempeño de tu negocio con datos en tiempo real.' },
];

const categories = [
  'Salones de Belleza', 'Spas & Bienestar', 'Consultorios Médicos',
  'Psicología & Coaching', 'Fitness & Deporte', 'Fotografía',
  'Talleres & Clases', 'Servicios a Domicilio',
];

const testimonials = [
  { name: 'María González', business: 'Salón Bella Vista', text: 'Desde que empecé a usar BookEasy, reduje las cancelaciones en un 40%. Mis clientes aman poder reservar desde su celular.' },
  { name: 'Dr. Carlos Reyes', business: 'Clínica Dental Reyes', text: 'Perfecto para mi consultorio. Mis pacientes reciben recordatorios automáticos y yo tengo todo organizado.' },
  { name: 'Sofía López', business: 'Studio Yoga Flow', text: 'Administro 3 instructores y 20 clases semanales sin complicaciones. Ahorré horas de trabajo administrativo.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900">BookEasy</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
              Iniciar sesión
            </Link>
            <Link href="/auth/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
              Empezar gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block bg-indigo-100 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
            Sistema de Reservas Inteligente
          </span>
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Gestiona tus citas<br />
            <span className="text-indigo-600">sin esfuerzo</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            La plataforma todo-en-uno para que cualquier negocio gestione reservas, personal y clientes.
            Configura tu agenda en minutos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-colors shadow-lg">
              Empezar gratis — sin tarjeta
            </Link>
            <Link href="/book/salon-bella-vista" className="border-2 border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:border-indigo-300 hover:text-indigo-600 transition-colors">
              Ver demo en vivo
            </Link>
          </div>
          <p className="text-sm text-gray-500 mt-4">14 días gratis · Sin tarjeta de crédito · Cancela cuando quieras</p>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Todo lo que necesitas</h2>
          <p className="text-gray-600 text-center mb-12 max-w-xl mx-auto">Herramientas poderosas para simplificar tu operación diaria.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-6 rounded-2xl border border-gray-100 hover:border-indigo-200 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Para cualquier tipo de negocio</h2>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {categories.map((cat) => (
              <span key={cat} className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-medium hover:border-indigo-300 hover:text-indigo-600 transition-colors cursor-default">
                {cat}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Lo que dicen nuestros clientes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map(({ name, business, text }) => (
              <div key={name} className="p-6 rounded-2xl border border-gray-100 bg-gray-50">
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="text-gray-600 mb-4 text-sm leading-relaxed">"{text}"</p>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{name}</p>
                  <p className="text-gray-500 text-xs">{business}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Precio simple y transparente</h2>
          <p className="text-indigo-200 mb-10">Sin sorpresas. Cancela cuando quieras.</p>
          <div className="bg-white rounded-2xl p-8">
            <div className="text-5xl font-bold text-gray-900 mb-1">$299<span className="text-xl font-normal text-gray-500">/mes</span></div>
            <p className="text-gray-500 mb-6">por negocio · todo incluido</p>
            <ul className="space-y-3 mb-8 text-left">
              {['Reservas ilimitadas', 'Hasta 10 miembros del personal', 'Recordatorios por email', 'Página de reservas personalizada', 'Dashboard y reportes', 'Soporte por chat'].map((item) => (
                <li key={item} className="flex items-center gap-2 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/auth/register" className="block w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
              Empezar 14 días gratis
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-500 rounded flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold">BookEasy</span>
          </div>
          <p className="text-sm">&copy; 2024 BookEasy. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
