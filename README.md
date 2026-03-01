# BookEasy — SaaS de Reservas y Citas

Plataforma multi-tenant para gestionar citas y reservas en cualquier tipo de negocio: salones de belleza, consultorios médicos, spas, fitness, talleres, etc.

## Características

- **Multi-tenant**: Cada negocio tiene su propio panel y página de reservas pública
- **Gestión completa**: Servicios, personal, horarios, clientes y reservas
- **Flujo de reserva para clientes**: Selección de servicio → personal → fecha → hora → confirmación
- **Dashboard**: Estadísticas, gestión de reservas, servicios y personal
- **Notificaciones por email**: Confirmaciones y cancelaciones automáticas
- **Disponibilidad en tiempo real**: Cálculo de slots basado en horarios y reservas existentes
- **API REST**: Documentada y extensible

## Stack Tecnológico

| Componente | Tecnología |
|-----------|-----------|
| Backend | Node.js + Express.js |
| Base de datos | PostgreSQL + Prisma ORM |
| Frontend | Next.js 14 + TypeScript + Tailwind CSS |
| Autenticación | JWT + bcrypt |
| Email | Nodemailer |
| Containerización | Docker + Docker Compose |

## Estructura del Proyecto

```
ServerBlack/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Esquema de BD
│   ├── src/
│   │   ├── config/                # DB, email
│   │   ├── controllers/           # Lógica de negocio
│   │   ├── middleware/            # Auth, error handling
│   │   ├── routes/                # Rutas de la API
│   │   ├── services/              # Lógica de disponibilidad
│   │   ├── utils/                 # Seed
│   │   └── server.js
│   └── package.json
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── page.tsx           # Landing page
│       │   ├── auth/              # Login, registro
│       │   ├── dashboard/         # Panel del negocio
│       │   └── book/[slug]/       # Página pública de reservas
│       ├── hooks/                 # useAuth (Zustand)
│       ├── lib/                   # API client, utils
│       └── types/                 # TypeScript types
├── docker-compose.yml
└── README.md
```

## Inicio Rápido

### Con Docker (recomendado)

```bash
# 1. Clonar y entrar al proyecto
cd ServerBlack

# 2. Copiar variables de entorno
cp backend/.env.example backend/.env

# 3. Levantar todo
docker-compose up -d

# 4. Poblar BD con datos de demo
docker-compose exec backend npm run db:seed
```

Visita:
- **Frontend**: http://localhost:3000
- **API**: http://localhost:4000/api/health
- **Demo de reservas**: http://localhost:3000/book/salon-bella-vista

### Sin Docker (desarrollo)

```bash
# Base de datos PostgreSQL requerida
# Configurar DATABASE_URL en backend/.env

# Backend
cd backend
npm install
npm run db:push
npm run db:seed
npm run dev          # → http://localhost:4000

# Frontend (nueva terminal)
cd frontend
npm install
cp .env.example .env.local
npm run dev          # → http://localhost:3000
```

## API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registro de usuario |
| POST | `/api/auth/login` | Inicio de sesión |
| GET | `/api/auth/me` | Datos del usuario actual |
| POST | `/api/auth/forgot-password` | Solicitar reset de contraseña |
| POST | `/api/auth/reset-password` | Restablecer contraseña |

### Negocios
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/businesses` | Crear negocio |
| GET | `/api/businesses/me` | Mi negocio |
| PUT | `/api/businesses/me` | Actualizar negocio |
| GET | `/api/businesses/me/stats` | Estadísticas |
| GET | `/api/businesses/public/:slug` | Negocio público (sin auth) |

### Servicios
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/services` | Listar servicios |
| POST | `/api/services` | Crear servicio |
| PUT | `/api/services/:id` | Actualizar servicio |
| DELETE | `/api/services/:id` | Eliminar servicio |

### Personal
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/staff` | Listar personal |
| POST | `/api/staff` | Agregar personal |
| PUT | `/api/staff/:id` | Actualizar |
| PUT | `/api/staff/:id/schedule` | Actualizar horario |
| DELETE | `/api/staff/:id` | Eliminar |

### Reservas
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/bookings/slots` | Slots disponibles (público) |
| POST | `/api/bookings` | Crear reserva (público) |
| GET | `/api/bookings` | Listar reservas del negocio |
| GET | `/api/bookings/:id` | Detalle de reserva |
| PATCH | `/api/bookings/:id/status` | Cambiar estado |

## Variables de Entorno

```env
# Backend (.env)
DATABASE_URL=postgresql://user:pass@localhost:5432/booking_saas
JWT_SECRET=tu-secreto-jwt
PORT=4000
FRONTEND_URL=http://localhost:3000

# Email (opcional en desarrollo)
SMTP_HOST=smtp.gmail.com
SMTP_USER=tu@gmail.com
SMTP_PASS=app-password

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Demo

- **Login**: `demo@bookeasy.com` / `password123`
- **Página de reservas**: `/book/salon-bella-vista`

## Roadmap

- [ ] Integración con Stripe para pagos
- [ ] Recordatorios por SMS (Twilio)
- [ ] Widget embebible para sitios externos
- [ ] Aplicación móvil (React Native)
- [ ] Multi-idioma
- [ ] Integración con Google Calendar
- [ ] Plan gratuito limitado

---

Desarrollado con BookEasy SaaS Platform
